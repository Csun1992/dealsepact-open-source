import base64
import logging
import re
from io import BytesIO
from typing import TypedDict

import pdfplumber
import pytesseract  # type: ignore
from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionMessageParam
from pdf2image import convert_from_bytes
from PIL.Image import Image
from pydantic import BaseModel
from werkzeug.datastructures import FileStorage

from ..flask_utils.flask_utils import load_openai_key


class FirstImageExtractionResponse(BaseModel):
    isTableInImage: bool
    extractedContentOfImage: str


class FinalImageExtractionResponse(BaseModel):
    extractedContentOfImage: str
    tableHasColumnHeaders: bool


class TableExtractionResponse(BaseModel):
    reasonings: str
    formattedPageText: str
    tableHasColumnHeaders: bool


class TableCheck(BaseModel):
    reasoning: str
    isTabularDataInText: bool


class ExtractContentReturn(TypedDict):
    full_text: str
    page_level_extraction: list[str]
    start_page_of_tables: dict[int, int]


class ExtractOCR:
    def __init__(
        self,
        pdf_file: FileStorage,
        filename: str,
        mime_type: str,
        max_page: int,
        ocr_threshold: int = 10,
        clean_text_threshold: int = 100,
    ):
        self.pdf_file = pdf_file
        self.filename = filename
        self.mime_type = mime_type
        self.max_page = max_page
        self.ocr_threshold = ocr_threshold
        self.clean_text_threshold = clean_text_threshold
        self.openai_api_key = load_openai_key()
        self.client = AsyncOpenAI(api_key=self.openai_api_key)

    def _get_screenshot(
        self, pdf_file_bytes: bytes, first_page_num: int, last_page_num: int
    ):
        image = convert_from_bytes(
            pdf_file_bytes,
            dpi=300,
            fmt="png",
            output_file="page",
            first_page=first_page_num,
            last_page=last_page_num,
        )
        return image

    async def _does_pdf_text_contain_table(self, extracted_pdf_text: str):
        system_prompt = f"""
        You are a specialized data analyst. You will receive a PDF Markdown extracted with pdfplumber.
        ## Your task:
            * Analyze the provided text to determine if it contains tabular or potentially tabular data.
            * Specifically check if it has numerical values arranged in a way resembling a table (e.g., columns, rows, or repeated patterns of numbers).
            * Potential tabular data from extraction usually follows the following format where a row name is followed by some data.
                Highest Expenses
                Hardware Costs 
                3000.98
                Employee Benefits Cost 
                30,980.23
                COGS
                190,457.38
            * Respond with:
                - True if the text contains tabular data or potential tabular data of numerical values,
                - False if it does not.
        ## Output:
            * isTabularDataInText: True if there are potentially tabular data, otherwise False

        ## Extracted PDF Markdown:
        {extracted_pdf_text}
        """.strip()
        response = await self.client.beta.chat.completions.parse(
            model="gpt-4o-mini",
            messages=[{"role": "system", "content": system_prompt}],
            response_format=TableCheck,
            temperature=0,
        )
        parsed_response = response.choices[0].message.parsed
        if not parsed_response:
            logging.error(
                "GPT-4o-mini call to check if tabular data exist in PDF failure"
            )
            return True  # If the check failed, we assume there is a table and process the table to be safe
        print("TABLE EXISTS IN PAGE", parsed_response.reasoning)
        return parsed_response.isTabularDataInText

    async def _clean_pymupdf_extracted_text_with_gpt(self, markdown_content: str):
        system_prompt = f"""
        You are an AI designed to reconstruct content from Markdown-formatted text extracted with pdfplumber from a {self.mime_type} file into its original structure. Ensure accuracy, preserve the structure, and handle data transformations according to the following instructions.

        ## Instructions
            1. **Reconstruct Content**:
                - Convert the Markdown content into a format closely resembling the original document (e.g., retaining tables, lists, headings, and formatting).
                - Maintain structural integrity, including sections, tables, and headings.

            2. **Handle Tabular Data**:
                - Reconstruct all tables to maintain clear row and column relationships.
                - Add descriptive labels to tables (e.g., "Table 1: Monthly Revenue") for easy referencing.

            3. **Determine if Column Headers Exist in the Original Text**
                * A column header is any row that explains or labels the meaning of each column (e.g., years such as “2022,” “2023,” “2024,” or categorical labels like “Revenue,” “Cost,” “Units Sold,” etc.).
                * Note the column header row labels do not have to exist in the index (first) column
                * Some tables may span multiple pages. If you encounter a partial table with no visible column header row on the current page, treat it as missing a column header (even if the header might have appeared on a previous page).
                * For each PDF page you process, examine every table to see if a header row is present.
                * If all tables on the current page include a column header row, you will report True.
                * If any table on the page does not have a column header row, you will report False.
                * For the table with missing header, insert an artificial header row for the table. Use "CONTINUED_HEADER" as the placeholder text for each column name in that artificially added header row.

            4. **Do Not Include Explanations**
                - Do **NOT** add any comments, explanations, or text that are not present in the original PDF.
                - Do **NOT** add any explanations or titles for the tables that are not present in the original texts

        ## Output
            1. formattedPageText: The content of the page that is well formatted with tables well organized
            2. tableHasColumnHeaders: If all the tables in the PDF page has column header, output True. Otherwise output False.

        ## Example
            1. **Markdown Example:**
            ```markdown
            #### Monthly Revenue Report
            [Metadata: Section - Monthly Revenue Report]

            **Input**:
            #### January 2023
            - **Revenue:** $(10,000)
            - **Expenses:** $14,000
            - **Cash Flow:** $4,000
            #### Feb 2023
            - **Revenue:** $(17,000)
            - **Expenses:** $12,000
            - **Cash Flow:** $(5,000)


            **Output**:
            #### formattedPageText:
            Table: Monthly Revenue Breakdown
            [Metadata: Table - Revenue Data]

            |            | Revenue  | Expenses | Cash Flow  |
            |------------|----------|----------|------------|
            | January    | -$10,000  | $14,000  | $4,000    |
            | February   | -$17,000  | $12,000  | -$5,000   |

            #### tableHasColumnHeader: True
            Explanation: This is a P&L statement and () means negative.
            The table has column header Revenue, Expenses and Cash Flow
            The first column is the index column that do not need to have header label

            2. **Markdown Example:**
            ```markdown
            #### Annual P&L statement

            **Input**:
            - **EBITDA:** $17,000
            - **Net Income:** $34,000
            - **Expense:** $12,000

            - **EBITDA:** $37,000
            - **Net Income:** $24,000
            - **Expense:** $18,000

            **Output**
            #### formattedPageText:
            Table: Monthly Revenue Breakdown
            [Metadata: Table - Revenue Data]
            |   CONTINUED_HEADER     |    CONTINUED_HEADER    |     CONTINUED_HEADER   |
            |------------------------|------------------------|------------------------|
            |        EBITDA          |       $17,000          |       $37,000          |
            |       Net Income       |       $34,000          |       $24,000          |
            |        Expense         |       $12,000          |       $18,000          |
            #### tableHasColumnHeader: False
            Explanation: The table does not have a column header to indicate what each entry in the column is. It appears the table is only a fraction of tables from previous page.
            So the table in the output does not have a column header and will use "CONTINUED_HEADER" as headers
        """.strip()

        messages: list[ChatCompletionMessageParam] = [
            {
                "role": "system",
                "content": system_prompt,
            },
            {
                "role": "assistant",
                "content": "Okay give me the input and I will give you the desired output.",
            },
            {
                "role": "user",
                "content": f"""### Input: {markdown_content} \n ### Output:""",
            },
        ]

        response = await self.client.beta.chat.completions.parse(
            model="gpt-4o",
            response_format=TableExtractionResponse,
            messages=messages,
        )
        parsed_response = response.choices[0].message.parsed
        if not parsed_response:
            return (
                "",
                False,
            )  # if parsed incorrectly, we assume some table does not have header
        print("REASONING OF the result", parsed_response.reasonings)
        return (
            parsed_response.formattedPageText,
            parsed_response.tableHasColumnHeaders,
        )

    async def _extract_text_from_image(self, image: Image, page_num: int):
        buffer = BytesIO()
        image.save(buffer, format="PNG")
        buffer.seek(0)
        base64_string = base64.b64encode(buffer.read()).decode("utf-8")

        first_extraction_prompt_system = """
        You are an experienced data analyst. You are tasked with extracting contents from PNG images.

        ## Instructions
            * Accurate Transcription
                - Capture all textual information visible in the images with the utmost precision.
                - Take special care to distinguish between easily confusable digits. Be extra careful not to confuse 2 and 7, 3 and 8, 5 and 6, 6 and 9
            * Numerical Values
                - Pay particular attention to numbers and ensure they match exactly what appears in the image.
            * Determine existence of tables
                - Analyze the provided text to determine if it contains tabular or potentially tabular data.
                - Specifically check if it has numerical values arranged in a way resembling a table (e.g., columns, rows, or repeated patterns of numbers).
                - Potential tabular data from extraction usually follows the following format where a row name is followed by some data.
                    Highest Expenses
                    Hardware Costs
                    3000.98
                    Employee Benefits Cost
                    30,980.23
                    COGS
                    190,457.38
            * Table Formatting (if table/potential tabular data exists)
                - Present each table as a Markdown table with dotted-line separators around every cell.
                - If a table does not have column headers in the original image, do not add them.
                - Preserve any empty columns or rows exactly as they appear (do not remove or fill them).
            * Determine if Column Headers Exist in the Original Text
                - A column header is any row that explains or labels the meaning of each column (e.g., years such as “2022,” “2023,” “2024,” or categorical labels like “Revenue,” “Cost,” “Units Sold,” etc.).
                - Note the column header row labels do not have to exist in the index (first) column
                - Some tables may span multiple pages. If you encounter a partial table with no visible column header row on the current page, treat it as missing a column header (even if the header might have appeared on a previous page).
                - For each PDF page you process, examine every table to see if a header row is present.
                - If all tables on the current page include a column header row, you will report True.
                - If any table on the page does not have a column header row, you will report False.
                - For the table with missing header, insert an artificial header row for the table. Use "CONTINUED_HEADER" as the placeholder text for each column name in that artificially added header row.
            * Do Not Include Explanations
                - Do **NOT** add any comments, explanations, or text that are not present in the original image.
                - Do **NOT** add any explanations or titles for the tables that are not present in the original texts


        ## Output:
            * isTableInImage: boolean value. True if there are tables of numerical values in the image, otherwise False.
            * extractedContentOfImage:
                - The corrected content of the tables, formatted in Markdown with dotted-line separators.
                - Include only the rows and columns that appear in the original image.

        ## Examples of table formatting:
            1.
            * Input:
                      Revenue Profit
            06/01/2024 $2000 $1000
            06/02/2024 $3000 $7000

            * Output:
            - isTableInImage: True
            - extractedContentOfImage:
                "
                |            | Revenue | Profit |
                |------------|---------|--------|
                | 06/01/2024 |  $2000  | $1000  |
                | 06/02/2024 |  $3000  | $7000  |
                "
            - tableHasColumnHeaders: True
            Explanation: The table headers are Revenue and Profit, the first column is the index column so it does not have to have header label


            2.
            * Input:
            06/01/2024 $3000 $7000
            06/02/2024 $9000 $1000

            * Output
            #### formattedPageText:
            Table: Monthly Revenue Breakdown
            [Metadata: Table - Revenue Data]

            |   CONTINUED_HEADER     |    CONTINUED_HEADER    |     CONTINUED_HEADER   |
            |------------------------|------------------------|------------------------|
            |        EBITDA          |       $17,000          |       $37,000          |
            |       Net Income       |       $34,000          |       $24,000          |
            |        Expense         |       $12,000          |       $18,000          |
            #### tableHasColumnHeader: False
            Explanation: The table does not have a column header to indicate what each entry in the column is. It appears the table is only a fraction of tables from previous page.
            So the table in the output does not have a column header and will use "CONTINUED_HEADER" as headers
        """.strip()

        # Construct the messages
        message_first_extraction: list[ChatCompletionMessageParam] = [
            {"role": "system", "content": first_extraction_prompt_system},
            {
                "role": "assistant",
                "content": "Sure, please give me the image and I will extract and format its content for you",
            },
            {
                "role": "user",
                "content": [
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/png;base64,{base64_string}",
                        },
                    },
                ],
            },
        ]

        response = await self.client.beta.chat.completions.parse(
            model="gpt-4o",
            messages=message_first_extraction,
            response_format=FirstImageExtractionResponse,
            temperature=0,
        )
        parsed_response = response.choices[0].message.parsed
        text_first_gpt, isTableInImage = (
            "",
            True,
        )  # when parsed response is not obtained, we assume there is a table and go ahead for the second extraction attempt
        if parsed_response:
            text_first_gpt = parsed_response.extractedContentOfImage
            isTableInImage = parsed_response.isTableInImage
        else:
            logging.error(
                f"Extract Text from Image first extraction failed to get results for page number {page_num}"
            )

        if not isTableInImage:
            return (
                text_first_gpt,
                True,  # If not table in the image then all tables have headers
            )

        text_py = pytesseract.image_to_string(image)

        final_extraction_prompt_system = """
        You are an experienced Quality Assurance Specialist. Your task is to compare two versions of extracted tables from a single image and determine the correct numeric values based on the original image.

        # Instructions
            * Compare and Correct Numeric Values
                - Focus specifically on numerical differences between the two provided table extractions.
                - Refer to the image to decide which numeric value is correct when there is a discrepancy.
            * Table Formatting
                - Present each table as a Markdown table with dotted-line separators around every cell.
                - If a table does not have column headers in the original image, do not add them.
                - Preserve any empty columns or rows exactly as they appear (do not remove or fill them).
            * Determine if Column Headers Exist in the Original Text
                - A column header is any row that explains or labels the meaning of each column (e.g., years such as “2022,” “2023,” “2024,” or categorical labels like “Revenue,” “Cost,” “Units Sold,” etc.).
                - Note the column header row labels do not have to exist in the index (first) column
                - Some tables may span multiple pages. If you encounter a partial table with no visible column header row on the current page, treat it as missing a column header (even if the header might have appeared on a previous page).
                - For each PDF page you process, examine every table to see if a header row is present.
                - If all tables on the current page include a column header row, you will report True.
                - If any table on the page does not have a column header row, you will report False.
                - For the table with missing header, insert an artificial header row for the table. Use "CONTINUED_HEADER" as the placeholder text for each column name in that artificially added header row.
            * Do Not Include Explanations
                - Do **NOT** add any comments, explanations, or text that are not present in the original image.
                - Do **NOT** add any explanations or titles for the tables that are not present in the original texts

        # Output
        Your final answer must include exactly the following keys:
            * extractedContentOfImage:
                - The corrected content of the tables, formatted in Markdown with dotted-line separators.
                - Include only the rows and columns that appear in the original image.
            * tableHasColumnHeaders:
                - True if every table in the original image has a visible column header.
                - False if any table lacks a visible column header.

        # Examples of table formatting:
            1.
            * Input:
                      Revenue Profit
            06/01/2024 $2000 $1000
            06/02/2024 $3000 $7000

            * Output:
            - isTableInImage: True
            - extractedContentOfImage:
                "
                |    Date    | Revenue | Profit |
                |------------|---------|--------|
                | 06/01/2024 |  $2000  | $1000  |
                | 06/02/2024 |  $3000  | $7000  |
                "
            - tableHasColumnHeaders: True
            Explanation: The table headers are Revenue and Profit, the first column is the index column so it does not have to have header label

            2.
            * Input:
            06/01/2024 $3000 $7000
            06/02/2024 $9000 $1000

            * Output
            #### formattedPageText:
            Table: Monthly Revenue Breakdown
            [Metadata: Table - Revenue Data]

            |   CONTINUED_HEADER     |    CONTINUED_HEADER    |     CONTINUED_HEADER   |
            |------------------------|------------------------|------------------------|
            |        EBITDA          |       $17,000          |       $37,000          |
            |       Net Income       |       $34,000          |       $24,000          |
            |        Expense         |       $12,000          |       $18,000          |
            #### tableHasColumnHeader: False
            Explanation: The table does not have a column header to indicate what each entry in the column is. It appears the table is only a fraction of tables from previous page.
            So the table in the output does not have a column header and will use "CONTINUED_HEADER" as headers
        """.strip()

        final_extraction_prompt_user = f"""
            ## First Extraction Result:
            {text_py}

            ## Second Extraction Result:
            {text_first_gpt}

            Provide the final table based on the differences and the PNG image below.
        """.strip()

        # Construct the messages
        message_final_extraction: list[ChatCompletionMessageParam] = [
            {"role": "system", "content": final_extraction_prompt_system},
            {
                "role": "assistant",
                "content": "Sure, please give me the previous extraction results and the image and I will extract and format its content for you",
            },
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": final_extraction_prompt_user},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:image/png;base64,{base64_string}",
                        },
                    },
                ],
            },
        ]

        response = await self.client.beta.chat.completions.parse(
            model="gpt-4o",
            messages=message_final_extraction,
            response_format=FinalImageExtractionResponse,
            temperature=0,
        )
        parsed_response = response.choices[0].message.parsed
        if not parsed_response:
            logging.error(
                f"Final Extraction of text from image failed for page number {page_num}"
            )
            return (
                "",
                False,
            )  # if the last extraction is not correctly executed, we assume table does not have header
        return (
            parsed_response.extractedContentOfImage,
            parsed_response.tableHasColumnHeaders,
        )

    async def _extract_all_handwritten_images(
        self, pdf_bytes: bytes
    ) -> ExtractContentReturn:
        images = self._get_screenshot(pdf_bytes, 1, self.max_page)
        total_pages = len(images)
        startPageOfTables = {
            i: i for i in range(total_pages + 1)
        }  # initialize the page number in the dict form 0 to avoid error thrown that break the indexing
        result: list[str] = []
        for page_num, image in enumerate(images, start=1):
            page_text_extraction_response = await self._extract_text_from_image(
                image, page_num
            )
            page_text_extraction, tables_have_column_headers = (
                page_text_extraction_response
            )
            if not tables_have_column_headers:
                if page_num == 1:
                    logging.error(
                        "THE FIRST PAGE OF PDF SHOULD NOT CONTAIN A TABLE WITHOUT HEADER"
                    )
                    continue
                startPageOfTables[page_num] = startPageOfTables[page_num - 1]
            result.append(page_text_extraction)
        full_text = "\n".join(result)
        return {
            "full_text": full_text,
            "page_level_extraction": result,
            "start_page_of_tables": startPageOfTables,
        }

    async def extract_content_async(self) -> ExtractContentReturn:
        self.pdf_file.seek(0)  # Ensure the stream is at the beginning
        pdf_bytes = self.pdf_file.read()
        pdf_file_io_object = BytesIO(pdf_bytes)
        pdfplumber_pdf_obj = pdfplumber.open(pdf_file_io_object)

        if not pdfplumber_pdf_obj.pages:  # for cases when images are all handwritten
            text_result = await self._extract_all_handwritten_images(pdf_bytes)
            await self.client.close()
            return text_result

        result: list[str] = []
        total_pages = len(pdfplumber_pdf_obj.pages)
        startPageOfTables = {i: i for i in range(total_pages + 1)}
        glyph_regex_pattern = re.compile(r"\(cid:\d+\)")
        for page_num, page_content in enumerate(pdfplumber_pdf_obj.pages, start=1):
            print("PAGENUMBER", page_num)
            if page_num > self.max_page:
                break

            print("START PROCESS THE PDF FILE EXTRACTION PROCESS")
            print("index=", page_num)
            page_text_extraction_raw = page_content.extract_text().strip()
            page_text_extraction_response = (
                page_text_extraction_raw,
                True,  # the only time this is used is when the pdf page is of pure text without table. So the all table has header in this case
            )
            glyph_exists = glyph_regex_pattern.search(page_text_extraction_raw)
            if len(page_text_extraction_raw) > self.ocr_threshold and not glyph_exists:
                print(
                    f"PDF IS RAW TEXT CAN BE PROCESSED WITH PDFPLUMBER FOR PAGE {page_num}"
                )
                logging.info("Clean the extraction")
                contain_table = await self._does_pdf_text_contain_table(
                    page_text_extraction_raw
                )
                if contain_table:
                    page_text_extraction_response = (
                        await self._clean_pymupdf_extracted_text_with_gpt(
                            page_text_extraction_raw
                        )
                    )
            else:
                print(f"PDF IS IMAGE FOR PAGE {page_num}")
                image = self._get_screenshot(pdf_bytes, page_num, page_num)
                print(self.filename, "get to the image iteration")
                page_text_extraction_response = await self._extract_text_from_image(
                    image[0], page_num
                )
            page_text_extraction, tables_have_column_headers = (
                page_text_extraction_response
            )
            if not tables_have_column_headers:
                if page_num == 1:
                    logging.error(
                        "THE FIRST PAGE OF PDF SHOULD NOT CONTAIN A TABLE WITHOUT HEADER"
                    )
                    continue
                startPageOfTables[page_num] = startPageOfTables[page_num - 1]
            result.append(page_text_extraction)
        full_text = "\n".join(result)
        await self.client.close()
        return {
            "full_text": full_text,
            "page_level_extraction": result,
            "start_page_of_tables": startPageOfTables,
        }
