import { z } from "zod";
import ExcelJS, { type Worksheet } from "exceljs";
import mime from "mime-types";

import {
  adminProcedure,
  createTRPCRouter,
  protectedProcedure,
} from "~/server/api/trpc";
import {
  type TextChunkType,
  type DocumentText,
  type File,
  type Folder,
  type PrismaClient,
  type Project,
} from "@prisma/client";

import {
  type excelQuestionAnswerDoubleCheckSchema,
  getExcelFileAnswer,
  getPDFFileAnswer,
} from "~/server/api/ai-calls";
import {
  formatError,
  GIGABYTE_BYTES,
  MEGABYTE_BYTES,
  processInBatches,
  ensureSatisfies,
  trimSuffix,
} from "~/lib/utils/utils";
import { isImage, isZip, MIME_TYPES } from "~/lib/utils/mime-types";
import {
  getFolderPathString,
  RecursiveZipIterator,
} from "~/lib/utils/file-utils";
import { env } from "~/env";
import {
  createFolderInSharePoint,
  downloadFileFromSharePoint,
  DRIVE_ID,
  type EvaluatedCell,
  evaluateFormulasWithSessionV2,
  getRootFolderForSharePoint,
  SITE_ID,
  uploadFileByFolderId,
  getDocxInPDFFormat,
} from "~/server/3p/microsoft";
import { withCache } from "~/lib/utils/cache";
import Logger from "~/server/utils/logger";
import { WorkbookSession } from "~/server/workbook-session";
import ArrayUtil, { zip } from "~/lib/utils/array-util";
import PgBossJobConfig, { sendJob } from "~/server/pg-boss/job-config";
import MapUtil, { DefaultMap } from "~/lib/utils/map-util";
import Flask from "../flask";
import { getFinalAnswer } from "~/server/api/ai-qa";
import { type AICallAttribution } from "../ai-calls/ai-call-utils";
import {
  type aiPdfSectionSchema,
  analyzeExcelSheet,
  analyzePdfTable,
  excelSectionSchema,
  excelTableSummarySchema,
  type pdfTableAnalysisSchema,
  sectionPDFPage,
  classifyPdfPage,
} from "../ai-calls/file-post-processing-ai-calls";
import { MAX_PREVIEW_FILE_SIZE_MB } from "./consts";
import { v4 } from "uuid";
import { vectorSearchTextChunkSchema } from "../types/ai-qa.types";
import {
  type ExcelSingleValue,
  type ExcelAnswerEvaluationResult,
} from "../types/excel.types";
import {
  getTextEmbedding,
  getTextEmbeddingsMap,
} from "../ai-calls/ai-embedding-utils";
import {
  PDF_SIMILAR_DOC_TYPES,
  PDF_QA_FILE_TYPE,
  WEBSITE_MIME_TYPES,
} from "~/lib/utils/mime-types";
import { normalizeUrlToRoot } from "~/lib/utils/url";
import {
  AdvisoryLockType,
  userToPsqlAdvisoryLockId,
  withPsqlAdvisoryLockTransaction,
} from "~/lib/utils/lock-utils";
import { imageFileUploadPostProcessing } from "../agents/images-indexing";
import axios from "axios";

async function insertTextChunk(
  db: PrismaClient,
  {
    project,
    documentTextId,
    file,
    type,
    text,
    embedding,
  }: {
    project: Project;
    documentTextId: number | null;
    file: File;
    type: TextChunkType;
    text: string;
    embedding: number[];
  },
) {
  return await db.$executeRaw`
    INSERT INTO text_chunk (project_id, document_text_id, file_id, type, text, embedding)
    VALUES (${project.id}, ${documentTextId}, ${file.id}, ${type}::"TextChunkType", ${text}, ${embedding})
  `;
}

async function webpageFileUploadPostProcessing({
  db,
  attribution,
  file,
  binaryData,
}: FileUploadPostProcessingParams) {
  const pdfTextExtractionResult = await Flask.extractPdfText(
    binaryData,
    file.name,
    file.mime_type,
  );
  const rawChunks = pdfTextExtractionResult.chunks;
  const chunks = rawChunks.filter((item) => item.text_chunk.trim() !== "");
  const pageTextList = pdfTextExtractionResult.page_text_list;

  const embeddings = await getTextEmbeddingsMap(
    chunks.map((chunk) => chunk.text_chunk),
  );

  await Promise.allSettled(
    pageTextList.map(async (pageText, index) => {
      const pageNum = index + 1;
      const documentObj = await db.documentText.create({
        data: {
          type: file.mime_type,
          project_id: attribution.project.id,
          file_id: file.id,
          page_number: pageNum,
          text: pageText,
          chain_of_thought_uuid: attribution.chainOfThoughtUUID,
        },
      });

      const pageChunks = chunks.filter(
        (chunk) => chunk.page_number === pageNum,
      );
      await Promise.allSettled(
        pageChunks.map(async (pageChunk) => {
          const embedding = embeddings.get(pageChunk.text_chunk);
          if (embedding == null) {
            Logger.error("missing-embedding-for-pdf-page-text-chunk", {
              data: { pageChunk },
            });
            return;
          }
          await insertTextChunk(db, {
            project: attribution.project,
            documentTextId: documentObj.id,
            file,
            type: "PDF_PAGE",
            text: pageChunk.text_chunk,
            embedding,
          });
        }),
      );
    }),
  );
}

export async function pdfFileUploadPostProcessing({
  db,
  attribution,
  file,
  binaryData,
}: FileUploadPostProcessingParams) {
  const pdfTextExtractionResult = await Flask.extractPdfText(
    binaryData,
    file.name,
    file.mime_type,
  );
  const rawChunks = pdfTextExtractionResult.chunks;
  const chunks = rawChunks.filter((item) => item.text_chunk.trim() !== "");
  const start_page_of_tables = pdfTextExtractionResult.start_page_of_tables;
  const pageTextList = pdfTextExtractionResult.page_text_list;
  const pageTextListTableConcatenated = pageTextList.map((pageText, index) => {
    const page_num = index + 1;
    const start_page_num_of_table = start_page_of_tables.get(page_num);
    let pageTextUpdated = pageText;
    if (
      start_page_num_of_table &&
      start_page_num_of_table > 0 &&
      start_page_num_of_table != page_num
    ) {
      pageTextUpdated = `${pageTextList[start_page_num_of_table - 1]}\nTable (Continued Below)\n${pageText}`;
    }
    return pageTextUpdated;
  });

  const pageDocumentTypeList = await processInBatches(
    5,
    pageTextListTableConcatenated.map(
      (pageText) => () => classifyPdfPage(attribution, pageText, file.name),
    ),
  );
  const sectionizedPages = await processInBatches(
    5,
    pageTextList.map(
      (pageText) => () => sectionPDFPage({ attribution, pageText }),
    ),
  );

  const shouldRunTableAnalysis = (
    section: z.infer<typeof aiPdfSectionSchema>,
  ) => section.type === "Table" || section.type === "Text Could Be Tabular";

  const sectionsToAnalyzePDFTablesIdxs = zip(
    pageTextListTableConcatenated,
    sectionizedPages,
  )
    .map(([pageText, pageSections], pageIdx) =>
      pageSections
        .map((section, sectionIdx) => ({
          section,
          sectionIdx,
          pageIdx,
          pageText,
        }))
        .filter(({ section }) => shouldRunTableAnalysis(section)),
    )
    .flat();

  const pdfTableAnalysisResultsMap = new DefaultMap(
    () => new Map<number, z.infer<typeof pdfTableAnalysisSchema>>(),
  );
  const pdfTableAnalysisResultsFlat = await processInBatches(
    5,
    sectionsToAnalyzePDFTablesIdxs.map(
      ({ section: { text }, pageText, pageIdx, sectionIdx }) =>
        async () => {
          const analysisResult = await analyzePdfTable({
            attribution,
            tableMarkdown: text,
            pageText,
            filename: file.name,
          });
          pdfTableAnalysisResultsMap
            .get(pageIdx)
            .set(sectionIdx, analysisResult);
          return analysisResult;
        },
    ),
  );

  const sectionizedPageWithSectionAnalysis = sectionizedPages.map(
    (pageSections, pageIdx) =>
      pageSections.map((section, sectionIdx) => ({
        ...section,
        tableAnalysis: pdfTableAnalysisResultsMap.get(pageIdx).get(sectionIdx),
      })),
  );
  const textSectionTexts = sectionizedPages
    .flat()
    .flat()
    .filter(({ type }) => type === "Text")
    .map(({ text }) => text);
  const textSectionChunks = await Flask.tiktokenChunkTexts(textSectionTexts);
  const textSectionTexts2Chunked = MapUtil.fromArrays(
    textSectionTexts,
    textSectionChunks,
  );

  const embeddings = await getTextEmbeddingsMap([
    ...chunks.map((chunk) => chunk.text_chunk),
    ...sectionizedPages.flat().flatMap(({ text }) => text),
    ...pdfTableAnalysisResultsFlat
      .map(({ dimensions }) => dimensions)
      .flat()
      .map((dimension) => dimension.description),
    ...textSectionChunks.flat(),
  ]);

  for (const [i, [pageText, pageSections, pageDocumentType]] of zip(
    pageTextList,
    sectionizedPageWithSectionAnalysis,
    pageDocumentTypeList,
  ).entries()) {
    const pageNumber = i + 1;
    const documentTextObj = await db.documentText.create({
      data: {
        type: DocumentTextTypes.PDF_PAGE,
        project_id: attribution.project.id,
        file_id: file.id,
        page_number: pageNumber,
        text: pageText,
        table_start_page_number: start_page_of_tables.get(pageNumber),
        data: {
          pageNumber,
          text: pageText,
          pageSections,
        },
        document_type: pageDocumentType.documentType,
        chain_of_thought_uuid: attribution.chainOfThoughtUUID,
      },
    });
    const pageChunks = chunks.filter(
      (chunk) => chunk.page_number === pageNumber,
    );
    for (const chunk of pageChunks) {
      const embedding = embeddings.get(chunk.text_chunk);
      if (embedding == null) {
        Logger.error("missing-embedding-for-pdf-page-text-chunk", {
          data: { chunk },
        });
        continue;
      }
      await insertTextChunk(db, {
        project: attribution.project,
        documentTextId: documentTextObj.id,
        file,
        type: "PDF_PAGE",
        text: chunk.text_chunk,
        embedding,
      });
    }

    for (const section of pageSections) {
      let texts;
      if (section.type === "Text") {
        texts = textSectionTexts2Chunked.get(section.text) ?? [section.text];
      } else if (shouldRunTableAnalysis(section)) {
        texts = section?.tableAnalysis?.dimensions.map((d) => d.description);
        if (texts == null) {
          Logger.error("missing-table-analysis-for-pdf-page", {
            data: { section },
          });
          continue;
        }
      } else {
        texts = [section.text];
      }
      for (const text of texts) {
        const embedding = embeddings.get(text);
        if (embedding == null) {
          Logger.error("missing-embedding-for-pdf-page-section", {
            data: { section },
          });
          continue;
        }
        const textChunkType = shouldRunTableAnalysis(section)
          ? "PDF_TABLE_DIMENSION_DESCRIPTION"
          : "PDF_PAGE_SECTION";
        await insertTextChunk(db, {
          project: attribution.project,
          documentTextId: documentTextObj.id,
          file,
          type: textChunkType,
          text,
          embedding,
        });
      }
    }
  }
}

export enum DocumentTextTypes {
  PDF_PAGE = "PDF_PAGE",
  EXCEL_SHEET_SUMMARY = "EXCEL_SHEET_SUMMARY",
  EXCEL_SHEET_ANALYSIS = "EXCEL_SHEET_ANALYSIS",
  EXCEL_TABLE_SUMMARY = "EXCEL_TABLE_SUMMARY",
  WEBPAGE = "WEBPAGE",
  ROOT_WEBPAGE = "ROOT_WEBPAGE",
}

const DocumentTextSheetAnalysisSchema = z.object({
  sheetName: z.string(),
  tableIdx: z.number(),
  table: z.object({
    section: excelSectionSchema,
    table: excelTableSummarySchema,
  }),
  sheetSummaryDocumentTextId: z.number(),
});

async function xlsxFileUploadPostProcessing({
  db,
  attribution,
  file,
  binaryData,
}: FileUploadPostProcessingParams) {
  const workbook = new ExcelJS.Workbook();
  try {
    await workbook.xlsx.load(binaryData);
  } catch (error) {
    Logger.event(
      "failed-to-load-workbook",
      {
        error: formatError(error),
        fileId: file.id,
        projectId: attribution.project.id,
      },
      "Failed to load a workbook. Is this file corrupt?",
    );

    // Exit early so we don't retry
    return;
  }

  const excelAnalyses = await Promise.all(
    workbook.worksheets.map((worksheet) =>
      analyzeExcelSheet(attribution, file.name, worksheet),
    ),
  );
  const chunks = ArrayUtil.filterNulls(
    excelAnalyses
      .map(({ metadata, tables }) =>
        [
          metadata.map((section) => section.summary).flat(),
          tables.map((table) => table.section.summary).flat(),
          tables
            .map(({ table: { dimensions } }) =>
              dimensions.map(({ description }) => description),
            )
            .flat(),
        ].flat(),
      )
      .flat(),
  ).filter((chunk) => chunk.length > 0);
  const embeddings = await getTextEmbeddingsMap(chunks);

  async function tryInsertTextChunk(
    type: TextChunkType,
    documentText: DocumentText,
    text: string | null | undefined,
  ) {
    if (text == null) {
      return;
    }
    const embedding = embeddings.get(text);
    if (embedding == null) {
      if (text.length > 0) {
        // Logger.error(
        //   "xlsx-chunk-insertion-no-embedding-failure",
        //   { data: { text, fileId: file.id, documentTextId: documentText.id } },
        //   "Failed to get embedding for text",
        // );
      }
      return;
    }
    await insertTextChunk(db, {
      project: attribution.project,
      documentTextId: documentText.id,
      file,
      type,
      text,
      embedding,
    });
  }

  for (const [sheetIdx, [worksheet, sheetAnalysis]] of zip(
    workbook.worksheets,
    excelAnalyses,
  ).entries()) {
    const sheetSummaryDocumentText = await db.documentText.create({
      data: {
        type: DocumentTextTypes.EXCEL_SHEET_SUMMARY,
        page_number: sheetIdx,
        text: worksheet.name,
        data: {
          sheetName: worksheet.name,
          sheetAnalysis,
        },
        document_type: sheetAnalysis.documentType,
        file_id: file.id,
        project_id: file.project_id,
        chain_of_thought_uuid: attribution.chainOfThoughtUUID,
      },
    });
    await tryInsertTextChunk(
      "EXCEL_SHEET_SUMMARY",
      sheetSummaryDocumentText,
      sheetAnalysis.sheetSummary,
    );
    for (const metadataSection of sheetAnalysis.metadata) {
      await tryInsertTextChunk(
        "EXCEL_METADATA_SUMMARY",
        sheetSummaryDocumentText,
        metadataSection.summary,
      );
    }
    for (const [tableIdx, table] of sheetAnalysis.tables.entries()) {
      const tableSummaryDocumentText = await db.documentText.create({
        data: {
          type: DocumentTextTypes.EXCEL_TABLE_SUMMARY,
          page_number: sheetIdx,
          text: worksheet.name,
          data: ensureSatisfies<
            z.infer<typeof DocumentTextSheetAnalysisSchema>
          >({
            sheetName: worksheet.name,
            tableIdx,
            table,
            sheetSummaryDocumentTextId: sheetSummaryDocumentText.id,
          }),
          file_id: file.id,
          project_id: file.project_id,
          chain_of_thought_uuid: attribution.chainOfThoughtUUID,
        },
      });
      await tryInsertTextChunk(
        "EXCEL_TABLE_SUMMARY",
        tableSummaryDocumentText,
        table.section.summary,
      );

      for (const dimension of table.table.dimensions) {
        await tryInsertTextChunk(
          "EXCEL_DIMENSION_DESCRIPTION",
          tableSummaryDocumentText,
          dimension.description,
        );
      }
    }
  }
}

async function zipFilePostProcessing({
  db,
  attribution: { project },
  file,
  binaryData,
}: FileUploadPostProcessingParams) {
  const folder = await db.folder.findUniqueOrThrow({
    where: { id: file.folder_id },
  });
  const zipIterator = await RecursiveZipIterator.create(binaryData);
  const zipFilenameAsFolderName = trimSuffix(file.name, ".zip");
  await zipIterator.forEach(async (relativePath, unzippedFile) => {
    const unzippedFolder = await upsertDirectoriesToPath(db, project, folder, [
      zipFilenameAsFolderName,
      ...relativePath,
    ]);
    const fileContent = await unzippedFile.async("nodebuffer");
    await uploadFile(
      db,
      project,
      {
        name: unzippedFile.name,
        binaryData: fileContent,
        sizeBytes: fileContent.byteLength,
        folder: unzippedFolder,
        mimeType: mime.lookup(unzippedFile.name) || "application/octet-stream",
      },
      { triggerPostProcessing: true, duplicateFilenameStrategy: "replace" },
    );
  });
}

async function xlsPostProcessing({
  db,
  attribution: { project },
  binaryData,
  file,
}: FileUploadPostProcessingParams) {
  // Both ExcelJS and Microsoft Graph API can't open XLS so convert to XLSX
  const xlsxFileBinary = await Flask.convertXlsToXlsx(binaryData);
  const folder = await db.folder.findUniqueOrThrow({
    where: { id: file.folder_id },
  });
  const updatedFileName = file.name.replaceAll(".xls", ".xlsx");
  await uploadFile(
    db,
    project,
    {
      name: updatedFileName,
      binaryData: xlsxFileBinary,
      sizeBytes: xlsxFileBinary.byteLength,
      mimeType: MIME_TYPES.APPLICATION.PDF,
      folder,
      sourceFileID: file.id,
    },
    { triggerPostProcessing: true, duplicateFilenameStrategy: "replace" },
  );
}

async function pdfPostProcessing({
  db,
  attribution: { project },
  file,
}: FileUploadPostProcessingParams) {
  // Both ExcelJS and Microsoft Graph API can't open XLS so convert to XLSX
  const pdfFileBinary = await getDocxInPDFFormat(file.sharepoint_id);
  if (pdfFileBinary == null) {
    throw new Error("Cannot get the pdf binary data from a docx");
  }
  const folder = await db.folder.findUniqueOrThrow({
    where: { id: file.folder_id },
  });
  const updatedFileName = file.name.replaceAll(".docx", ".pdf");
  await uploadFile(
    db,
    project,
    {
      name: updatedFileName,
      binaryData: pdfFileBinary,
      sizeBytes: pdfFileBinary.byteLength,
      mimeType: MIME_TYPES.APPLICATION.PDF,
      folder,
      sourceFileID: file.id,
    },
    { triggerPostProcessing: true, duplicateFilenameStrategy: "replace" },
  );
}

export type FileUploadPostProcessingParams = {
  db: PrismaClient;
  attribution: AICallAttribution;
  file: File;
  binaryData: Buffer;
};
const MAX_POST_PROCESSING_FILE_SIZE_BYTES = 1 * GIGABYTE_BYTES;
export async function fileUploadPostProcessing(
  params: FileUploadPostProcessingParams,
) {
  if (params.file.size_bytes > MAX_POST_PROCESSING_FILE_SIZE_BYTES) {
    Logger.event("skip-post-processing-file-too-large", {
      size: params.file.size_bytes,
      fileId: params.file.id,
    });
    return;
  }
  if (params.file.mime_type == MIME_TYPES.APPLICATION.OOXML_WORD) {
    await pdfPostProcessing(params);
  } else if (PDF_SIMILAR_DOC_TYPES.includes(params.file.mime_type)) {
    await pdfFileUploadPostProcessing(params);
  } else if (
    params.file.mime_type ===
    "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
  ) {
    await xlsxFileUploadPostProcessing(params);
  } else if (isZip(params.file.mime_type)) {
    await zipFilePostProcessing(params);
  } else if (
    params.file.mime_type === MIME_TYPES.APPLICATION.MSEXCEL ||
    params.file.name.endsWith(".xls")
  ) {
    await xlsPostProcessing(params);
  } else if (WEBSITE_MIME_TYPES.includes(params.file.mime_type)) {
    await webpageFileUploadPostProcessing(params);
  } else if (isImage(params.file.mime_type)) {
    await imageFileUploadPostProcessing(params);
  }
}

export async function vectorSearchFiles(
  db: PrismaClient,
  project: Project,
  query: string,
  totalFilesToReturn: number,
) {
  const embedding = await getTextEmbedding(query);

  const topFiles = await db.$queryRaw`
    WITH topFilesTemp AS (
      SELECT
      text_chunk.id,
      text_chunk.text,
      text_chunk.type,
      text_chunk.file_id,
      text_chunk.document_text_id,
      document_text.page_number,
      CASE
        WHEN document_text.data IS NULL OR document_text.data->>'sheetName' IS NULL THEN NULL
        ELSE document_text.data->>'sheetName'
      END AS sheetname,
      file.mime_type,
      (embedding <=> ${embedding}::vector) AS distance
      FROM text_chunk
      left join file
      on file.id = text_chunk.file_id
      left join document_text 
      on text_chunk.document_text_id = document_text.id
      WHERE text_chunk.project_id = ${project.id} 
      AND vector_dims(embedding) = ${embedding.length}
      AND (file.mime_type = ANY(${PDF_QA_FILE_TYPE}) OR document_text.data->>'sheetName' IS NOT NULL)
    ),
    topFilesRank as (
      select topFilesTemp.*,
      ROW_NUMBER() over (PARTITION BY file_id, sheetname, page_number ORDER BY distance ASC)::int as rank_number
      from topFilesTemp
    )
    SELECT *
    FROM topFilesRank
    WHERE rank_number = 1
    ORDER BY distance ASC
    LIMIT 100;
  `;

  const allChunks = z.array(vectorSearchTextChunkSchema).parse(topFiles);
  const pdfChunks = allChunks.filter((chunk) =>
    PDF_QA_FILE_TYPE.includes(chunk.mime_type),
  );
  const excelChunks = allChunks.filter(
    (chunk) => chunk.mime_type === MIME_TYPES.APPLICATION.OOXML_EXCEL,
  );
  // Pick at least one chunk from each type
  // the following code is temporay and need to be refactored later
  let chunks = [];
  if (totalFilesToReturn >= 2) {
    const pdfChunk = pdfChunks.length > 0 ? pdfChunks.shift() : null;
    const excelChunk = excelChunks.length > 0 ? excelChunks.shift() : null;

    if (pdfChunk) chunks.push(pdfChunk);
    if (excelChunk) chunks.push(excelChunk);
  }

  // Merge remaining chunks and sort by distance
  const remainingChunks = [...pdfChunks, ...excelChunks].sort(
    (a, b) => a.distance - b.distance,
  );

  // Fill the remaining slots to reach a total of 4
  while (chunks.length < totalFilesToReturn && remainingChunks.length > 0) {
    chunks.push(remainingChunks.shift()!);
  }

  chunks = ArrayUtil.sortAscending(chunks, (chunk) => chunk.distance);

  const [files, documentTexts] = await Promise.all([
    db.file.findMany({
      where: { id: { in: chunks.map((c) => c.file_id) } },
    }),
    db.documentText.findMany({
      where: {
        id: {
          in: ArrayUtil.filterNulls(chunks.map((c) => c.document_text_id)),
        },
      },
    }),
  ]);
  const filesById = new Map(files.map((f) => [f.id, f]));
  const docTextsById = new Map(documentTexts.map((dt) => [dt.id, dt]));

  // The following part is temporary and should be refactored later.
  // It is to filter down the chunks so that we only keep four chunks with lowest distance
  // With at least one excel and one pdf

  const result = chunks.map((chunk) => {
    const file = filesById.get(chunk.file_id);
    if (file == null) {
      throw new Error("Unexpected missing file from text chunk search");
    }
    const documentText = docTextsById.get(chunk.document_text_id ?? -1) ?? null;
    return {
      chunk,
      file,
      documentText,
    };
  });
  return result;
}

export async function upsertDirectoriesToPath(
  db: PrismaClient,
  project: Project,
  rootFolder: Folder,
  path: string[],
) {
  let folderPointer = rootFolder;
  for (const folderName of path) {
    const existingFolder = await db.folder.findUnique({
      where: {
        project_id_parent_id_name: {
          project_id: project.id,
          name: folderName,
          parent_id: folderPointer.id,
        },
      },
    });
    if (existingFolder != null) {
      folderPointer = existingFolder;
      continue;
    }

    // No existing folder so we need to create a folder in sharepoint to back it
    const newSharepointFolder = await createFolderInSharePoint({
      siteId: SITE_ID,
      driveId: DRIVE_ID,
      parentFolderId: folderPointer.sharepoint_id,
      folderName: folderName,
    });
    const newFolder = await db.folder.create({
      data: {
        project_id: project.id,
        name: folderName,
        parent_id: folderPointer.id,
        sharepoint_id: newSharepointFolder.id,
      },
    });
    folderPointer = newFolder;
  }
  return folderPointer;
}

async function _getRootSharepointFolder_DO_NOT_USE_UNCACHED() {
  const rootFileFolderName = env.DRIVE_DATA_FOLDER;

  const siteRoot = await getRootFolderForSharePoint(SITE_ID, DRIVE_ID);
  const folder = siteRoot.value.find((f) => f.name === rootFileFolderName);
  if (folder != null) {
    return folder;
  }
  return await createFolderInSharePoint({
    siteId: SITE_ID,
    driveId: DRIVE_ID,
    parentFolderId: "root",
    folderName: rootFileFolderName,
  });
}
const getRootSharepointFolder = withCache(
  _getRootSharepointFolder_DO_NOT_USE_UNCACHED,
);

export async function evaluateExcelFormulasForAnswer(
  wbSession: WorkbookSession,
  worksheet: Worksheet,
  answer: z.infer<typeof excelQuestionAnswerDoubleCheckSchema>,
): Promise<ExcelAnswerEvaluationResult> {
  const formulasFlat = answer.values
    .map((v) => [v.formula, ...v.labelSourceCells])
    .flat();
  const evalResult = await evaluateExcelFormulasInSession(
    wbSession,
    worksheet,
    formulasFlat,
  );
  const res = [];
  let resultIdx = 0;
  for (const answerValue of answer.values) {
    const formulaResult = evalResult[resultIdx++] ?? null;
    const labelResults = answerValue.labelSourceCells.map(
      () => evalResult[resultIdx++] ?? null,
    );
    res.push({
      formula: formulaResult,
      labelSource: labelResults,
    });
  }
  return res;
}

export function standardizeFormula(formula: string): string {
  return formula.startsWith("=") ? formula : "=" + formula;
}

export async function evaluateExcelFormulasInSession(
  wbSession: WorkbookSession,
  worksheet: Worksheet,
  formulas: string[],
) {
  let results: (ExcelSingleValue | null)[] = formulas.map(() => null);

  await wbSession.withRemoteSession(async (sessionParams) => {
    results = await evaluateFormulasWithSessionV2({
      ...sessionParams,
      worksheetName: worksheet.name,
      formulas: formulas.map(standardizeFormula),
    });
  });

  return results;
}

function breakFilenameDown(filename: string, mimeType: string) {
  const indexOfDot = filename.lastIndexOf(".");
  const fileExtension =
    indexOfDot === -1
      ? mime.extension(mimeType)
      : filename.substring(indexOfDot + 1);

  return {
    name: indexOfDot === -1 ? filename : filename.substring(0, indexOfDot),
    extension: fileExtension === false ? null : fileExtension,
  };
}

function getFilenameWithCount(
  filename: string,
  mimeType: string,
  count: number,
) {
  if (count === 0) {
    return filename;
  }
  const { name, extension } = breakFilenameDown(filename, mimeType);
  if (extension == null) {
    return `${name} (${count})`;
  }

  return `${name} (${count}).${extension}`;
}

async function findUniqueFilenameByAppendingCount(
  db: PrismaClient,
  folder: Folder,
  filename: string,
  mimeType: string,
) {
  let count = 1;
  let existingFile = await db.file.findUnique({
    where: {
      folder_id_name: {
        name: getFilenameWithCount(filename, mimeType, count),
        folder_id: folder.id,
      },
    },
  });
  while (existingFile != null) {
    count++;
    existingFile = await db.file.findUnique({
      where: {
        folder_id_name: {
          name: getFilenameWithCount(filename, mimeType, count),
          folder_id: folder.id,
        },
      },
    });
  }
  return getFilenameWithCount(filename, mimeType, count);
}

type FileUploadOptions = {
  duplicateFilenameStrategy: "replace" | "append-count";
  triggerPostProcessing: boolean;
};

export async function uploadFile(
  db: PrismaClient,
  project: Project,
  file: {
    name: string;
    binaryData: Buffer | ReadableStream;
    sizeBytes: number;
    mimeType: string;
    folder: Folder;
    sourceFileID?: number;
  },
  uploadOptions: FileUploadOptions,
) {
  console.log(
    "Uploading file to",
    project.id,
    await getFolderPathString(db, file.folder),
    file.name,
  );

  let existingFile = await db.file.findUnique({
    where: { folder_id_name: { name: file.name, folder_id: file.folder.id } },
  });

  if (
    existingFile != null &&
    uploadOptions.duplicateFilenameStrategy === "append-count"
  ) {
    file.name = await findUniqueFilenameByAppendingCount(
      db,
      file.folder,
      file.name,
      file.mimeType,
    );
    existingFile = null;
  }

  let reservedId;
  if (existingFile != null) {
    reservedId = existingFile.id;
  } else {
    const nextvalQueryResult = await db.$queryRaw<
      { nextval: bigint }[]
    >`SELECT nextval('public.file_id_seq')`;
    reservedId = Number(nextvalQueryResult[0]!.nextval);
  }

  const { extension } = breakFilenameDown(file.name, file.mimeType);
  const sharepointFileName =
    extension != null
      ? `${reservedId.toString()}.${extension}`
      : reservedId.toString();
  const sharepointFile = await uploadFileByFolderId(
    file.folder.sharepoint_id,
    file.binaryData,
    sharepointFileName,
  );

  if (existingFile != null) {
    return await db.file.update({
      where: { id: existingFile.id },
      data: {
        name: file.name,
        mime_type: file.mimeType,
        size_bytes: file.sizeBytes,
        folder_id: file.folder.id,
        sharepoint_id: sharepointFile.id,
        source_file_id: file.sourceFileID,
      },
    });
  }

  const createdFile = await db.file.create({
    data: {
      project_id: project.id,
      id: reservedId,
      name: file.name,
      mime_type: file.mimeType,
      size_bytes: file.sizeBytes,
      folder_id: file.folder.id,
      sharepoint_id: sharepointFile.id,
      source_file_id: file.sourceFileID,
    },
  });
  if (!uploadOptions.triggerPostProcessing) {
    return createdFile;
  }
  void (async () => {
    await sendJob(
      PgBossJobConfig.UPLOAD_POST_PROCESSING,
      {
        fileId: createdFile.id,
        projectId: project.id,
      },
      project,
    );
  })();
  return createdFile;
}

export function getExcelSourceFromTextChunk(
  chunk: z.infer<typeof vectorSearchTextChunkSchema>,
  documentText: DocumentText | null,
) {
  if (documentText == null) {
    return null;
  }
  const docTextDataParseResult = DocumentTextSheetAnalysisSchema.safeParse(
    documentText.data,
  );
  if (!docTextDataParseResult.success) {
    return null;
  }
  const docTextData = docTextDataParseResult.data;
  return {
    fileId: chunk.file_id,
    sheetName: docTextData.sheetName,
  };
}

export async function reindexFile(
  db: PrismaClient,
  attribution: AICallAttribution,
  file: File,
) {
  await Promise.all([
    db.textChunk.deleteMany({
      where: { file_id: file.id },
    }),
    db.documentText.deleteMany({ where: { file_id: file.id } }),
  ]);

  const binaryData = await downloadFileFromSharePoint(file.sharepoint_id);
  await fileUploadPostProcessing({
    db,
    attribution,
    file,
    binaryData,
  });
}

export async function getOrCreateRootFolder(
  db: PrismaClient,
  project: Project,
) {
  const existingRootFolder = await db.folder.findFirst({
    where: {
      project_id: project.id,
      name: project.name,
      parent_id: null,
    },
  });
  if (existingRootFolder != null) {
    return existingRootFolder;
  }
  const rootSharepointFolder = await getRootSharepointFolder();
  const projectSharepointFolder = await createFolderInSharePoint({
    siteId: SITE_ID,
    driveId: DRIVE_ID,
    parentFolderId: rootSharepointFolder.id,
    folderName: `project-${project.id}`,
  });
  return await db.folder.create({
    data: {
      project_id: project.id,
      name: project.name,
      parent_id: null,
      sharepoint_id: projectSharepointFolder.id,
    },
  });
}

export async function answerDataroomQuestionEndpoint(
  db: PrismaClient,
  attribution: AICallAttribution,
  query: string,
  config: { numAnswers: number },
) {
  const vectorSearchResult = await vectorSearchFiles(
    db,
    attribution.project,
    query,
    config.numAnswers,
  );
  const t1 = new Date().getTime();
  const ans = await getFinalAnswer(attribution, vectorSearchResult, query);
  const t2 = new Date().getTime();
  console.log("getFinalAnswer TOOK", ((t2 - t1) / 1000).toFixed(1), "seconds");
  return ans;
}

export const fileRouter = createTRPCRouter({
  vectorSearchFiles: protectedProcedure
    .input(z.object({ query: z.string(), projectId: z.number() }))
    .query(async ({ ctx, input: { query, projectId } }) => {
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      return await vectorSearchFiles(ctx.db, project, query, 4);
    }),

  answerDataroomQuestion: protectedProcedure
    .input(z.object({ query: z.string(), projectId: z.number() }))
    .query(async ({ ctx, input: { query, projectId } }) => {
      const { user, ...project } = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
        include: { user: true },
      });
      const attribution = {
        user,
        project,
        chainOfThoughtUUID: v4(),
      };

      const t0 = new Date().getTime();
      const vectorSearchResult = await vectorSearchFiles(
        ctx.db,
        project,
        query,
        4,
      );
      const t1 = new Date().getTime();
      console.log("VECTOR SEARCH FOUND N RESULTS =", vectorSearchResult.length);
      console.log(
        "VECTOR SEARCH TOOK",
        ((t1 - t0) / 1000).toFixed(1),
        "seconds",
      );
      console.log(
        "  By mime =",
        MapUtil.mapValues(
          MapUtil.groupBy(vectorSearchResult, (r) => r.file.mime_type),
          (arr) => arr.length,
        ),
      );
      console.log(
        "  By chunk type =",
        MapUtil.mapValues(
          MapUtil.groupBy(vectorSearchResult, (r) => r.chunk.type),
          (arr) => arr.length,
        ),
      );
      console.log(
        "  By doc text type =",
        MapUtil.mapValues(
          MapUtil.groupBy(vectorSearchResult, (r) => r.documentText?.type),
          (arr) => arr.length,
        ),
      );
      const ans = await getFinalAnswer(attribution, vectorSearchResult, query);
      const t2 = new Date().getTime();
      console.log(
        "getFinalAnswer TOOK",
        ((t2 - t1) / 1000).toFixed(1),
        "seconds",
      );
      return {
        result: ans,
        debugData: { vectorSearchResult },
        chainOfThoughtUuid: attribution.chainOfThoughtUUID,
      };
    }),

  answerExcelQuestion: protectedProcedure
    .input(z.object({ query: z.string(), projectId: z.number() }))
    .query(async ({ ctx, input: { query, projectId } }) => {
      const { user, ...project } = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
        include: { user: true },
      });
      const attribution = {
        user,
        project,
        chainOfThoughtUUID: v4(),
      };
      // This function makes a huge assumption - The most relevant sheet DOES have the answer
      const filesWithChunks = await vectorSearchFiles(
        ctx.db,
        project,
        query,
        1,
      );
      const excelFilesWithChunks = filesWithChunks.filter(
        ({ file }) => file?.mime_type === MIME_TYPES.APPLICATION.OOXML_EXCEL,
      );
      const bestExcelFilesWithChunks: typeof filesWithChunks = [];
      const NUM_TOP_FILES = 3;
      for (const { file, ...other } of excelFilesWithChunks) {
        if (bestExcelFilesWithChunks.length >= NUM_TOP_FILES) {
          break;
        }
        if (bestExcelFilesWithChunks.some((fwc) => fwc.file.id === file.id)) {
          continue;
        }
        bestExcelFilesWithChunks.push({ file, ...other });
      }
      if (bestExcelFilesWithChunks.length === 0) {
        return {
          filesWithChunks,
          answersForTopFiles: [],
        };
      }
      const answersForTopFilesBeforeEvaluation = await Promise.all(
        bestExcelFilesWithChunks.map(async ({ file, chunk }) => {
          const bestExcelSheetFile = await ctx.db.file.findUniqueOrThrow({
            where: { id: file.id },
          });
          const wbSession = await WorkbookSession.open(bestExcelSheetFile);
          const answer = await getExcelFileAnswer(
            attribution,
            bestExcelSheetFile.name,
            wbSession.workbook,
            query,
          );

          return {
            wbSession,
            file,
            chunk,
            answer,
          };
        }),
      );
      const answersForTopFiles = [];
      for (const {
        wbSession,
        file,
        chunk,
        answer,
      } of answersForTopFilesBeforeEvaluation) {
        const { values } = answer;
        if (answer.error || values.length === 0) {
          answersForTopFiles.push({
            file,
            chunk,
            answer: {
              ...answer,
              evaluationResults: new Map<string, EvaluatedCell | null>(),
            },
          });
          continue;
        }
        const formulas = values.map((v) => v.formula);
        const evaluated = await evaluateExcelFormulasInSession(
          wbSession,
          wbSession.workbook.worksheets[0]!,
          formulas,
        );
        const evaluationResults = new Map(ArrayUtil.zip(formulas, evaluated));

        answersForTopFiles.push({
          file,
          chunk,
          answer: {
            ...answer,
            evaluationResults,
          },
        });
      }
      return {
        filesWithChunks,
        answersForTopFiles,
      };
    }),

  answerPDFQuestion: protectedProcedure
    .input(z.object({ query: z.string(), projectId: z.number() }))
    .query(async ({ ctx, input: { query, projectId } }) => {
      const { user, ...project } = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
        include: { user: true },
      });
      const attribution = {
        user,
        project,
        chainOfThoughtUUID: v4(),
      };
      const filesWithChunks = await vectorSearchFiles(
        ctx.db,
        project,
        query,
        1,
      );
      const excelFilesWithChunks = filesWithChunks.filter(
        ({ file }) => file?.mime_type === MIME_TYPES.APPLICATION.PDF,
      );
      const bestExcelFilesWithChunks: typeof filesWithChunks = [];
      const NUM_TOP_FILES = 3;
      for (const { file, ...other } of excelFilesWithChunks) {
        if (bestExcelFilesWithChunks.length >= NUM_TOP_FILES) {
          break;
        }
        if (bestExcelFilesWithChunks.some((fwc) => fwc.file.id === file.id)) {
          continue;
        }
        bestExcelFilesWithChunks.push({ file, ...other });
      }
      if (bestExcelFilesWithChunks.length === 0) {
        return {
          filesWithChunks,
          answersForTopFiles: [],
        };
      }

      const answersForTopFilesBeforeEvaluation = await Promise.all(
        bestExcelFilesWithChunks.map(async ({ file, chunk }) => {
          const bestExcelSheetFile = await ctx.db.file.findUniqueOrThrow({
            where: { id: file.id },
          });

          const pdfText = await ctx.db.documentText.findFirstOrThrow({
            where: { file_id: file.id },
          }); // To change the logic later
          const answer = await getPDFFileAnswer(
            attribution,
            bestExcelSheetFile.name,
            pdfText.text,
            query,
          );

          return {
            pdfText,
            file,
            chunk,
            answer,
          };
        }),
      );
      const answersForTopFiles = [];
      for (const {
        file,
        chunk,
        answer,
      } of answersForTopFilesBeforeEvaluation) {
        answersForTopFiles.push({ file, chunk, answer });
      }
      return {
        filesWithChunks,
        answersForTopFiles,
      };
    }),
  reindexFile: adminProcedure
    .input(z.object({ fileId: z.number() }))
    .mutation(async ({ ctx: { db }, input: { fileId } }) => {
      const { project, ...file } = await db.file.findUniqueOrThrow({
        where: { id: fileId },
        include: { project: true },
      });
      const user = await db.user.findUniqueOrThrow({
        where: { id: project.user_id },
      });
      const attribution = {
        project,
        user,
        chainOfThoughtUUID: v4(),
      };
      await reindexFile(db, attribution, file);
    }),

  createProject: protectedProcedure
    .input(
      z.object({
        projectName: z.string(),
        websiteUrl: z.string(),
      }),
    )
    .mutation(
      async ({
        ctx,
        input: { projectName, websiteUrl: websiteUrlUserInput },
      }) => {
        const websiteUrl = normalizeUrlToRoot(websiteUrlUserInput);
        const siteRes = await axios.get(websiteUrl);
        if (siteRes.status !== 200) {
          throw new Error(`Could not reach "${websiteUrl}"`);
        }

        const user = ctx.session.user;
        const project = await withPsqlAdvisoryLockTransaction(
          AdvisoryLockType.USER,
          userToPsqlAdvisoryLockId(user),
          async (tx) => {
            const userInTransaction = await tx.user.findUniqueOrThrow({
              where: { id: user.id },
            });
            if (userInTransaction.credits < 1) {
              throw new Error("Not enough credits");
            }
            await tx.user.update({
              where: { id: user.id },
              data: { credits: { decrement: 1 } },
            });
            return await tx.project.create({
              data: {
                name: projectName,
                user_id: ctx.session.user.id,
                website_url: websiteUrl,
                state: "CREATED",
              },
            });
          },
        );
        return project;
      },
    ),
  getProjectsStillProcessing: protectedProcedure
    .input(z.object({ projectIds: z.array(z.number()) }))
    .query(async ({ ctx, input: { projectIds } }) => {
      const projects = await ctx.db.project.findMany({
        where: { user_id: ctx.session.user.id, id: { in: projectIds } },
      });
      if (projects.length === 0) {
        return [];
      }
      const projectIdsStillProcessing = projects
        .filter(({ state }) => state !== "READY")
        .map(({ id }) => id);
      return projectIdsStillProcessing;
    }),
  updateUserContactInfo: protectedProcedure
    .input(
      z.object({
        name: z.string().nullable(),
        cim_cover_email: z.string().nullable(),
        phone_number: z.string().nullable(),
        office_address: z.string().nullable(),
        office_state: z.string().nullable(),
        office_city: z.string().nullable(),
        office_zip: z.string().nullable(),
        business_website: z.string().nullable(),
      }),
    )
    .mutation(
      async ({
        ctx,
        input: {
          name,
          cim_cover_email,
          phone_number,
          office_address,
          office_state,
          office_city,
          office_zip,
          business_website,
        },
      }) => {
        const userNewInfo = await ctx.db.user.update({
          where: { id: ctx.session.user.id },
          data: {
            name,
            cim_cover_email,
            phone_number,
            office_address,
            office_state,
            office_city,
            office_zip,
            business_website,
          },
        });
        return userNewInfo;
      },
    ),
  getFilePreviewData: protectedProcedure
    .input(
      z.object({
        projectId: z.number(),
        fileId: z.number(),
      }),
    )
    .output(
      z.union([
        z.object({
          success: z.literal(true),
          base64Binary: z.string(),
        }),
        z.object({
          success: z.literal(false),
          error: z.enum(["file-too-big"]),
        }),
      ]),
    )
    .query(async ({ ctx, input: { projectId, fileId } }) => {
      const project = await ctx.db.project.findUniqueOrThrow({
        where: { id: projectId, user_id: ctx.session.user.id },
      });
      const file = await ctx.db.file.findUniqueOrThrow({
        where: { id: fileId, project_id: project.id },
      });
      if (file.size_bytes > MAX_PREVIEW_FILE_SIZE_MB * MEGABYTE_BYTES) {
        return { error: "file-too-big", success: false };
      }
      const binary = await downloadFileFromSharePoint(file.sharepoint_id);
      return { base64Binary: binary.toString("base64"), success: true };
    }),
});

export type FileRouter = typeof fileRouter;
