import axios from "axios";
import { z } from "zod";
import Logger from "../utils/logger";
import { type ExportPptxSchema } from "~/lib/types/synced/export.types";
import { type MIME_TYPES } from "~/lib/utils/mime-types";
import { type ImageSources } from "./agents/images-indexing";

export type ImageMimeType =
  (typeof MIME_TYPES.IMAGE)[keyof typeof MIME_TYPES.IMAGE];

const ImageClassificationSchema = z
  .object({
    isPhoto: z.boolean(),
    isLocationMap: z.boolean(),
    isLogo: z.boolean(),
    description: z.string(),
    width: z.number(),
    height: z.number(),
    imageSection: z.string(),
  })
  .nullable();
const ChunkSchema = z.object({
  page_number: z.number(), // Ensure page_number is an integer
  text_chunk: z.string(), // Ensure text_chunk is a string
});

const PdfTextExtractionResultSchema = z.object({
  page_text_list: z.array(z.string()),
  chunks: z.array(ChunkSchema), // Array of objects conforming to ChunkSchema
  start_page_of_tables: z.record(z.number()).transform((obj) => {
    return new Map(Object.entries(obj).map(([key, val]) => [Number(key), val]));
  }),
});

const FLASK_URL = "http://flaskapp:5000";
async function extractPdfText(
  pdfBuffer: Buffer,
  filename: string,
  fileType: string,
): Promise<z.infer<typeof PdfTextExtractionResultSchema>> {
  // Create a FormData object to send the file
  const formData = new FormData();
  formData.append("file", new Blob([pdfBuffer]), filename);
  formData.append("fileType", fileType);
  // TODO(use env variable for python host)
  const response = await axios.post(`${FLASK_URL}/chunk-pdf`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  if (response.status !== 200) {
    throw new Error(`Unexpected response status: ${response.status}`);
  }

  return PdfTextExtractionResultSchema.parse(response.data);
}

async function convertXlsToXlsx(xlsBuffer: Buffer): Promise<Buffer> {
  try {
    const formData = new FormData();
    formData.append("file", new Blob([xlsBuffer]), "file.xls");

    const response = await axios.post(
      `${FLASK_URL}/convert-xls-to-xlsx`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        responseType: "arraybuffer",
      },
    );

    return Buffer.from(response.data);
  } catch (error) {
    Logger.error(
      "convertXlsToXlsx-failure",
      { error },
      "Error converting file:",
    );
    throw error;
  }
}

async function tiktokenChunkTexts(texts: string[]): Promise<string[][]> {
  try {
    const response = await axios.post(`${FLASK_URL}/chunk-text`, {
      texts,
    });

    return z.array(z.array(z.string())).parse(response.data);
  } catch (error) {
    Logger.error(
      "tiktokenChunkTexts-failure",
      { error },
      "Error converting file:",
    );
    throw error;
  }
}

async function rerankChunks(
  chunks: { chunk_text: string; id: number }[],
  query: string,
): Promise<number> {
  const formData = { chunk: chunks, query: query };
  const RerankResponseSchema = z.array(
    z.object({
      rerank_score: z.number(),
      id: z.number(),
    }),
  );
  const response = await axios.post(`${FLASK_URL}/rerank`, formData);
  const rerank_score = RerankResponseSchema.parse(response.data);
  const rerank_score_sorted = rerank_score.sort(
    (a, b) => b.rerank_score - a.rerank_score,
  );
  const best_chunk_id = rerank_score_sorted[0]?.id;

  if (best_chunk_id == null) {
    throw new Error("The best_chunk_id should not be null");
  }
  return best_chunk_id;
}

async function exportToPptx(data: z.infer<typeof ExportPptxSchema>) {
  const response = await axios.post(`${FLASK_URL}/export-to-pptx`, data, {
    responseType: "arraybuffer",
  });

  return Buffer.from(response.data);
}

async function classifyImages(
  imageBuffer: Buffer,
  imageName: string,
  companyDescription: string,
  outline: string,
  sections: string[],
  imageMimeType: ImageMimeType,
  imageSource: ImageSources,
) {
  const formData = new FormData();
  formData.append("file", new Blob([imageBuffer]), imageName);
  formData.append("fileType", imageMimeType);
  formData.append("companyDescription", companyDescription);
  formData.append("imageSource", imageSource);
  formData.append("outline", outline);
  formData.append("sections", JSON.stringify(sections));
  // TODO(use env variable for python host)
  const response = await axios.post(`${FLASK_URL}/classify-images`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });
  if (response.status !== 200) {
    throw new Error(`Unexpected response status: ${response.status}`);
  }

  return ImageClassificationSchema.parse(response.data);
}

async function convertGradientImageColors(
  buffer: Buffer,
  mimeType: string,
  colorParams: {
    orig_start_hex: string;
    orig_end_hex: string;
    target_start_hex: string;
  },
): Promise<ArrayBuffer> {
  const formData = new FormData();
  // Convert the Buffer to a Blob using the provided MIME type.
  const blob = new Blob([buffer], { type: mimeType });
  formData.append("image", blob, "image.png");
  formData.append("orig_start_hex", colorParams.orig_start_hex);
  formData.append("orig_end_hex", colorParams.orig_end_hex);
  formData.append("target_start_hex", colorParams.target_start_hex);

  const response = await axios.post(
    `${FLASK_URL}/convert-image-gradient`,
    formData,
    {
      responseType: "arraybuffer",
      headers: {
        "Content-Type": "multipart/form-data",
      },
    },
  );

  return Buffer.from(response.data);
}

const Flask = {
  convertXlsToXlsx,
  extractPdfText,
  tiktokenChunkTexts,
  rerankChunks,
  exportToPptx,
  classifyImages,
  convertGradientImageColors,
};

export default Flask;
