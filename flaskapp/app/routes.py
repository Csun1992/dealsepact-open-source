import base64
import json
import logging
import re
from enum import Enum
from io import BytesIO

import cv2
import nltk  # type: ignore
import numpy as np
import tiktoken
import xlrd  # type: ignore
from flask import Blueprint, jsonify, request, send_file
from nltk.tokenize import sent_tokenize  # type: ignore
from openai import AsyncOpenAI
from openai.types.chat import ChatCompletionMessageParam
from openpyxl import Workbook, load_workbook
from PIL import Image
from pydantic import BaseModel
from sentence_transformers import CrossEncoder
from werkzeug.datastructures import FileStorage

from app.ts_sync.generated.ExportPptxSchema import ExportPptxSchema

from .export.pptx_exporter import export_to_pptx
from .extract_ocr.extract_ocr import (
    ExtractOCR,
)
from .flask_utils.flask_utils import (
    load_openai_key,
)

main = Blueprint("main", __name__)

# TODO move to build logic instead of run logic
nltk.download("punkt")
nltk.download("punkt_tab")

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


class ImageSources(str, Enum):
    WEBSITE = "WEBSITE"
    FILES_UPLOAD = "FILES"
    USER_UPLOAD = "USER"
    STOCK_PHOTO = "STOCK_PHTOTO"


MIME_TO_FORMAT = {
    "image/png": "PNG",
    "image/jpeg": "JPEG",
    "image/jpg": "JPEG",
    "image/gif": "GIF",
    "image/webp": "WEBP",
}


@main.errorhandler(Exception)
def handle_uncaught_exception(ex: Exception):
    logger.error("Uncaught exception occurred", exc_info=ex)
    logger.error(f"Request details: {request.method} {request.url}")

    return jsonify({"error": str(ex)}), 500


DEFAULT_CHUNK_SIZE = 1000
DEFAULT_OVERLAP = 250


def tiktoken_chunk_text(
    tokenizer: tiktoken.Encoding,
    text: str,
    chunk_size: int = DEFAULT_CHUNK_SIZE,
    overlap: int = DEFAULT_OVERLAP,
):
    # Clean up text
    text = re.sub(r"^[^a-zA-Z0-9]+", "", text.strip())
    if not text:
        return []

    # Split into sentences
    sentences = sent_tokenize(text)

    # Precompute token lengths of each sentence
    sentence_token_lengths = [len(tokenizer.encode(s)) for s in sentences]

    chunks = []
    start_idx = 0

    while start_idx < len(sentences):
        end_idx = start_idx + 1
        current_length = sentence_token_lengths[start_idx]
        while (
            end_idx < len(sentences)
            and current_length + sentence_token_lengths[end_idx] <= chunk_size
        ):
            current_length += sentence_token_lengths[end_idx]
            end_idx += 1

        chunk_sentences = sentences[start_idx:end_idx]
        chunk_text = " ".join(chunk_sentences).strip()
        chunks.append(chunk_text)

        if end_idx >= len(sentences):
            break

        overlap_tokens_sum = 0
        next_start_idx = end_idx
        while (
            next_start_idx > start_idx + 1
            and overlap_tokens_sum + sentence_token_lengths[next_start_idx] <= overlap
        ):
            overlap_tokens_sum += sentence_token_lengths[next_start_idx]
            next_start_idx -= 1

        start_idx = next_start_idx

    return chunks


@main.route("/chunk-text", methods=["POST"])
async def chunk_text():
    data = request.get_json()
    if not data:
        return jsonify({"error": "Invalid or missing JSON"}), 400

    if "texts" not in data:
        return jsonify({"error": "Missing 'texts': str[] parameter"}), 400

    texts = data["texts"]
    if not isinstance(texts, list) or not all(isinstance(i, str) for i in texts):
        return jsonify({"error": "Invalid type for 'texts': str[] parameter"}), 400

    chunk_size = data.get("chunk_size", DEFAULT_CHUNK_SIZE)
    overlap = data.get("overlap", DEFAULT_OVERLAP)

    tokenizer = tiktoken.get_encoding("cl100k_base")
    return [
        tiktoken_chunk_text(tokenizer, text, chunk_size=chunk_size, overlap=overlap)
        for text in texts
    ]


@main.route("/chunk-pdf", methods=["POST"])
async def chunk_pdf():
    MAX_PAGES = 32  # TODO use proper parsing that can index everything
    # Check if the request contains a file
    if "file" not in request.files:
        return jsonify({"error": "No file provided"}), 400

    # Get the file from the request
    file = request.files["file"]
    filename = file.filename
    mime_type = request.form.get("fileType")
    if not mime_type or not filename:
        raise ValueError(
            "Expecting both mime type and filename for pdf related files but got None"
        )
    mime_type = mime_type.lower()
    start_page_of_tables: dict[int, int] = {}
    page_content_list: list[str] = []
    if mime_type in ["text/plain", "text/html", "text/csv", "webpage", "root_webpage"]:
        page_content_list = [file.read().decode("utf-8")]
    else:
        extract_ocr = ExtractOCR(file, filename, mime_type, MAX_PAGES)
        extraction_result = await extract_ocr.extract_content_async()
        print("got extraction_result for", filename)
        page_content_list = extraction_result["page_level_extraction"]
        start_page_of_tables = extraction_result["start_page_of_tables"]

    # Initialize the tokenizer from tiktoken (e.g., for OpenAI's models)
    tokenizer = tiktoken.get_encoding(
        "cl100k_base"
    )  # Use appropriate encoding for your model

    chunk_size = 1500  # Tokens per chunk
    overlap = 250

    chunks = []
    current_chunk = []
    current_length = 0

    for page_num, page_content in enumerate(page_content_list, start=1):
        page_content = re.sub(r"^[^a-zA-Z0-9]+", "", page_content.strip())
        # ignore pages that are blank
        if not page_content:
            continue
        sentences = sent_tokenize(page_content)

        for sentence in sentences:
            # Count tokens in the current sentence
            sentence_tokens = tokenizer.encode(sentence)
            sentence_length = len(sentence_tokens)

            if current_length + sentence_length > chunk_size:
                # Add the current chunk to the chunks list
                chunks.append(
                    {"page_number": page_num, "text_chunk": " ".join(current_chunk)}
                )
                # Add overlap to the next chunk
                overlap_tokens = tokenizer.encode(" ".join(current_chunk))[-overlap:]
                current_chunk = tokenizer.decode(
                    overlap_tokens
                ).split()  # Convert tokens back to words
                current_length = len(overlap_tokens)

            current_chunk.append(sentence)
            current_length += sentence_length

        if current_chunk:  # Add the last chunk
            chunks.append(
                {"page_number": page_num, "text_chunk": " ".join(current_chunk)}
            )
    return jsonify(
        {
            "page_text_list": page_content_list,
            "chunks": chunks,
            "start_page_of_tables": start_page_of_tables,
        }
    )


def load_xls_file_into_workbook(uploaded_file: FileStorage):
    try:
        return xlrd.open_workbook(file_contents=uploaded_file.read(), verbosity=1)
    except Exception:
        pass

    file_stream = BytesIO(uploaded_file.read())
    return load_workbook(file_stream)


@main.route("/convert-xls-to-xlsx", methods=["POST"])
async def convert_xls_to_xlsx():
    try:
        if "file" not in request.files:
            return jsonify({"error": "No file provided"}), 400

        uploaded_file = request.files["file"]

        if not uploaded_file.filename.endswith(".xls"):  # type: ignore
            return jsonify({"error": "Only .xls files are supported"}), 400

        xls_book = load_xls_file_into_workbook(uploaded_file)
        xls_sheet = xls_book.sheet_by_index(0)  # type: ignore

        xlsx_book = Workbook()

        for sheet_idx in range(xls_book.nsheets):  # type: ignore
            xls_sheet = xls_book.sheet_by_index(sheet_idx)  # type: ignore
            if sheet_idx == 0:
                xlsx_sheet = xlsx_book.active
                xlsx_sheet.title = xls_sheet.name  # type: ignore
            else:
                xlsx_sheet = xlsx_book.create_sheet(title=xls_sheet.name)

            for row_idx in range(xls_sheet.nrows):
                row_values = xls_sheet.row_values(row_idx)
                xlsx_sheet.append([str(cell) for cell in row_values])  # type: ignore

        xlsx_buffer = BytesIO()
        xlsx_book.save(xlsx_buffer)
        xlsx_buffer.seek(0)

        return send_file(
            xlsx_buffer,
            mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            as_attachment=True,
            download_name="converted.xlsx",
        )

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@main.route("/rerank", methods=["POST"])
async def rerank():
    data = request.get_json()
    chunks = data.get("chunk", [])
    query = data.get("query", "")
    qa_pairs = [(query, i["chunk_text"]) for i in chunks]
    id_list = [i["id"] for i in chunks]

    model = CrossEncoder("/app/flaskapp/app/models/ms-marco-MiniLM-L-12-v2")
    scores = [float(i) for i in model.predict(qa_pairs)]
    result = []
    for i, j in zip(id_list, scores, strict=False):
        result.append({"id": i, "rerank_score": j})
    return jsonify(result)


@main.route("/export-to-pptx", methods=["POST"])
async def export_to_pptx_endpoint():
    request_data = request.get_json()
    export_data = ExportPptxSchema.model_validate(request_data)

    bytesio = export_to_pptx(export_data)

    return send_file(
        bytesio,
        mimetype="application/vnd.openxmlformats-officedocument.presentationml.presentation",
        as_attachment=True,
        download_name="converted-from-python.pptx",
    )


@main.route("/classify-images", methods=["POST"])
async def classify_image():
    file = request.files["file"]
    filename = file.filename
    mime_type = request.form.get("fileType")
    image_source = request.form.get("imageSource")
    outline = request.form.get("outline")
    sections = request.form.get("sections")
    if not sections:
        raise ValueError("Sections list should not be none typed")
    sections = json.loads(sections)
    SECTIONS = Enum(
        "SECTIONS",
        dict(
            zip(
                sections,
                sections,
                strict=False,
            )
        ),
    )
    print(SECTIONS)

    class ImageClassificationSchema(BaseModel):
        description: str
        isPhoto: bool
        isLocationMap: bool
        isLogo: bool
        imageSection: SECTIONS

    if not mime_type:
        raise ValueError("Expecting the mime type for the image but got None")
    mime_type = mime_type.lower()
    company_description = request.form.get("companyDescription")
    image_bytes = file.read()
    base64_string = base64.b64encode(image_bytes).decode("utf-8")
    image = Image.open(BytesIO(image_bytes)).convert("RGB")  # Load from binary
    width, height = image.size
    if image_source != ImageSources.FILES_UPLOAD and width <= 150 and height <= 150:
        return jsonify(None)
    system_prompt = f"""
    You are an experienced graphical designer working on an M&A deal. You are given an {mime_type} image. The image will be used to create Confidential Information Memorandum.
    You need to classify the image into different categories to help the investment bankers to choose the best image to use for different sections of CIM.

    #Input:
        * Description of the company on sale.
        * Image that is related to the company.

    # Instructions:
        * Describe the image in a couple of sentences based on the company's description, noting any recognizable text or features in the image.
        * Repeat the name of the **company on sale**
        * Determine if the image is:
            - A location map (e.g., image of a google map or satellite map) that indicates the location of the business
            - An actual photograph of the concrete offerings of business or a screenshot of data charts, collages, or newspapers etc
            - A logo
        * Assign the image to the most suitable CIM section.
        * Some guidelines for you to assign photos to different sections:
            - Sections that related to Operations images showing how the company operates (e.g., chefs cooking for restaurant business, workers making stuff for manufacturing business).
            - Business Overview for images that have the name, logos or identity of the **company on sale**.
                1. If inside the image, the name or logo of the **company on sale** is shown prominently, it is a good indication the image should be in the Business Overview section
                2. Otherwise, it may be better in other sections
            - Products and Services for images highlighting the company’s offerings or the images of customers.
                1. Company offerings include food served for restaurants, different wines for winery, dog grooming for pet service company etc
                2. Images of customers include customer logos, customer names etc
            - Sections related to Executive Summary or Financial Overview are for charts illustrating financial data.
            - Market Overview for charts or visuals about market trends.
            - Sales and Marketing for anything related to promotional materials or newspaper/media coverage or all news media that the company is on.

    # Output:
        * description: A description of the image content based on the company description, any extracted words. Include the decision of which section this image should belong to.
        * isPhoto: True if it's an actual photograph of the concrete offering of the business; False if it’s a collage, chart etc.
        * isLocationMap: True if the image is a location map otherwise False.
        * isLogo: True if the image is a logo like otherwise False
        * imageSection: The section that the image is best to be placed in

    # A brief description of the company on sale is: {company_description}.
    # The outline of CIM is given by: {outline}
    """.strip()
    messages: list[ChatCompletionMessageParam] = [
        {"role": "system", "content": system_prompt},
        {
            "role": "assistant",
            "content": "Okay, give me the image and I will classify it for you.",
        },
        {
            "role": "user",
            "content": [
                {
                    "type": "text",
                    "text": f"This is the image with image name as {filename}:",
                },
                {
                    "type": "image_url",
                    "image_url": {
                        "url": f"data:{mime_type};base64,{base64_string}",
                        "detail": "low",
                    },
                },
            ],
        },
    ]

    client = AsyncOpenAI(api_key=load_openai_key())
    response = await client.beta.chat.completions.parse(
        model="gpt-4o",
        messages=messages,
        response_format=ImageClassificationSchema,
        temperature=0,
    )
    parsed_response = response.choices[0].message.parsed
    await client.close()
    if not parsed_response:
        raise ValueError("Not getting the response for image classifications API call")
    print(parsed_response.imageSection.name)
    return jsonify(
        {
            "width": width,
            "height": height,
            "isPhoto": parsed_response.isPhoto,
            "isLocationMap": parsed_response.isLocationMap,
            "isLogo": parsed_response.isLogo,
            "description": parsed_response.description,
            "imageSection": parsed_response.imageSection.name,
        }
    )


@main.route("/check-if-image-dark", methods=["POST"])
def is_image_dark():
    BRIGHTNESS_THRESHOLD = 127
    RED_LUMINANCE_WEIGHT = 0.299
    GREEN_LUMINANCE_WEIGHT = 0.587
    BLUE_LUMINANCE_WEIGHT = 0.114
    ALPHA_MAX = 255.0
    DEFAULT_TRANSPARENT_BRIGHTNESS = 0
    CHANNEL_COUNT_DIMENSION = 2
    COLOR_IMAGE_DIMENSIONS = 3
    BGRA_CHANNEL_COUNT = 4

    file = request.files["file"]
    file_bytes = np.frombuffer(file.read(), np.uint8)
    image_np = cv2.imdecode(file_bytes, cv2.IMREAD_COLOR)

    if (
        len(image_np.shape) == COLOR_IMAGE_DIMENSIONS
        and image_np.shape[CHANNEL_COUNT_DIMENSION] == BGRA_CHANNEL_COUNT
    ):
        b, g, r, a = cv2.split(image_np)
        gray = (
            RED_LUMINANCE_WEIGHT * r
            + GREEN_LUMINANCE_WEIGHT * g
            + BLUE_LUMINANCE_WEIGHT * b
        )
        alpha_norm = a / ALPHA_MAX
        total_alpha = np.sum(alpha_norm)

        if total_alpha == 0:
            avg_brightness = DEFAULT_TRANSPARENT_BRIGHTNESS
        else:
            weighted_sum = np.sum(gray * alpha_norm)
            avg_brightness = weighted_sum / total_alpha
    else:
        gray = cv2.cvtColor(image_np, cv2.COLOR_BGR2GRAY).astype(np.float64)
        avg_brightness = np.mean(gray)
    return jsonify({"is_image_dark": bool(avg_brightness < BRIGHTNESS_THRESHOLD)})
