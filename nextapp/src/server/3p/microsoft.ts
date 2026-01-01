import { z } from "zod";
import axios from "axios";
import Logger from "~/server/utils/logger";
import { getColumnLetter, parseExcelRange } from "~/lib/utils/workbook";
import { type Readable } from "stream";
import StreamUtil from "~/lib/utils/stream-util";
import { getExcelResultFromRawAPIOutput } from "~/lib/utils/workbook.types";
import { type ExcelSingleValue } from "../api/types/excel.types";
import { Buffer } from "buffer";

export const SITE_ID = "0e72cf10-ea3b-43c9-bd93-22e2d5ffd658";
export const DRIVE_ID =
  "b!EM9yDjvqyUO9kyLi1f_WWHG2YYNpKgxCiiIieEG4aIyNN-8Im0e0QZQhaAlKGZIQ";
const TENANT_ID = "35a91982-54cf-42ec-9a48-7cd95f09b56c";
const CLIENT_ID = "9aea040b-3cc6-4021-b12f-048f5e622c89";
const CLIENT_SECRET = process.env.MICROSOFT_APP_CLIENT_SECRET!;

const driveUserSchema = z.object({
  displayName: z.string().optional(),
  id: z.string().optional(),
  email: z.string().optional(),
});

const drivesSchema = z.object({
  value: z.array(
    z.object({
      id: z.string(),
      driveType: z.string(),
      webUrl: z.string(),
      name: z.string(),
      owner: z
        .object({
          user: driveUserSchema.optional(),
          group: driveUserSchema.optional(),
        })
        .optional(),
    }),
  ),
});
export const listDrives = async (): Promise<z.infer<typeof drivesSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `https://graph.microsoft.com/v1.0/drives`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = drivesSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error("list-drives-failure", { error }, "Error listing drives:");
    throw new Error("Failed to list drives");
  }
};

const folderSchema = z.object({
  id: z.string(),
  name: z.string(),
  webUrl: z.string().optional(),
});

const rootFolderSchema = z.object({
  value: z.array(folderSchema),
});

export const getRootFolderForSharePoint = async (
  siteId: string,
  driveId: string,
): Promise<z.infer<typeof rootFolderSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/root/children`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = rootFolderSchema.parse(response.data);
    return data;
  } catch (error) {
    Logger.error(
      "get-root-folder-failure",
      { error },
      "Error fetching root folder for SharePoint:",
    );
    return { value: [] };
  }
};

const createFolderResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  webUrl: z.string(),
});
export const createFolderInSharePoint = async ({
  siteId,
  driveId,
  parentFolderId, // Pass "root" for root folder or a specific folder ID
  folderName,
}: {
  siteId: string;
  driveId: string;
  parentFolderId: string;
  folderName: string;
}): Promise<z.infer<typeof createFolderResponseSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${parentFolderId}/children`;

  try {
    const response = await axios.post(
      url,
      {
        name: folderName,
        folder: {},
      },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    const data = createFolderResponseSchema.parse(response.data);
    return data;
  } catch (error) {
    Logger.error("sharepoint-folder-creation-failure", { error, data: {} });
    throw error;
  }
};

const fileListSchema = z.object({
  value: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      webUrl: z.string(),
      folder: z.object({ childCount: z.number() }).optional(),
      file: z
        .object({ mimeType: z.string(), hash: z.string().optional() })
        .optional(),
    }),
  ),
});
export const listFilesInFolder = async (
  driveId: string,
  folderPathOrId = "root",
): Promise<z.infer<typeof fileListSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();

  // Construct the URL using the driveId
  const url =
    folderPathOrId === "root"
      ? `https://graph.microsoft.com/v1.0/drives/${driveId}/root/children`
      : `https://graph.microsoft.com/v1.0/drives/${driveId}/items/${folderPathOrId}/children`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    // Validate the response with Zod
    const data = fileListSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error(
      "list-files-in-folder-failure",
      { error },
      "Error listing files in folder:",
    );
    throw new Error("Failed to list files in folder");
  }
};

const worksheetsSchema = z.object({
  value: z.array(
    z.object({
      id: z.string(),
      name: z.string(),
      visibility: z.string().optional(),
    }),
  ),
});

type DrivePointer = {
  driveId: string;
  siteId?: string;
};
const DRIVE_POINTER = {
  driveId: DRIVE_ID,
  siteId: SITE_ID,
};
function getDriveBaseURL({ driveId, siteId }: DrivePointer) {
  if (siteId != null) {
    return `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}`;
  }
  return `https://graph.microsoft.com/v1.0/drives/${driveId}`;
}

export const driveItemMetadataSchema = z.object({
  "@odata.context": z.string(),
  "@microsoft.graph.downloadUrl": z.string().optional(),
  createdBy: z
    .object({
      user: driveUserSchema.optional(),
    })
    .optional(),
  createdDateTime: z.string().optional(),
  eTag: z.string().optional(),
  id: z.string(),
  lastModifiedBy: z
    .object({
      user: driveUserSchema.optional(),
    })
    .optional(),
  lastModifiedDateTime: z.string().optional(),
  name: z.string(),
  parentReference: z
    .object({
      driveType: z.string().optional(),
      driveId: z.string().optional(),
      id: z.string().optional(),
      name: z.string().optional(),
      path: z.string().optional(),
      siteId: z.string().optional(),
    })
    .optional(),
  webUrl: z.string().optional(),
  cTag: z.string().optional(),
  file: z
    .object({
      hashes: z
        .object({
          quickXorHash: z.string().optional(),
        })
        .optional(),
      mimeType: z.string().optional(),
    })
    .optional(),
  fileSystemInfo: z
    .object({
      createdDateTime: z.string().optional(),
      lastModifiedDateTime: z.string().optional(),
    })
    .optional(),
  shared: z
    .object({
      scope: z.string().optional(),
    })
    .optional(),
  size: z.number().optional(),
});

interface FilePointer extends DrivePointer {
  itemId: string;
}
export const getFileMetadata = async (
  filePointer: FilePointer,
): Promise<z.infer<typeof driveItemMetadataSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `${getDriveBaseURL(filePointer)}/items/${filePointer.itemId}`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });
    return driveItemMetadataSchema.parse(response.data); // Inspect the `parentReference`
  } catch (error: unknown) {
    Logger.error(
      "get-file-metadata-failure",
      { error },
      "Error fetching file metadata:",
    );
    throw new Error("Failed to fetch file metadata");
  }
};

export const getWorksheets = async (
  fileId: string,
): Promise<z.infer<typeof worksheetsSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `https://graph.microsoft.com/v1.0/me/drive/items/${fileId}/workbook/worksheets`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = worksheetsSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error("get-worksheets", { error }, "Error fetching worksheets:");
    throw new Error("Failed to fetch worksheets");
  }
};

export const getWorksheetsForSharePoint = async (
  siteId: string,
  driveId: string,
  itemId: string,
): Promise<z.infer<typeof worksheetsSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${itemId}/workbook/worksheets`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = worksheetsSchema.parse(response.data);
    return data;
  } catch (error) {
    Logger.error(
      "get-worksheets-for-sharepoint-failure",
      { error },
      "Error fetching worksheets for SharePoint file:",
    );
    return { value: [] };
  }
};

// Zod schema for the session creation response
const workbookSessionSchema = z.object({
  id: z.string(),
});

export async function startWorkbookSession({
  siteId,
  driveId,
  fileId,
}: {
  siteId: string;
  driveId: string;
  fileId: string;
}): Promise<z.infer<typeof workbookSessionSchema> | null> {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  try {
    const sessionUrl = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${fileId}/workbook/createSession`;
    const sessionResponse = await axios.post(
      sessionUrl,
      { persistChanges: false },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      },
    );

    return workbookSessionSchema.parse(sessionResponse.data);
  } catch (error) {
    Logger.error(
      "start-wb-session-failure",
      { error },
      "Failed to start workbook session",
    );
    return null;
  }
}

export async function getDocxInPDFFormat(
  sharepointId: string,
): Promise<Buffer | null> {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `${getDriveBaseURL(DRIVE_POINTER)}/items/${sharepointId}/content?format=pdf`;
  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/octet-stream",
      },
      responseType: "arraybuffer",
    });
    return Buffer.from(response.data);
  } catch (error) {
    Logger.error(
      "get-docx-file-in-pdf-format-failure",
      { error },
      "Failed to load the docx file into the PDF file with the one drive api",
    );
    return null;
  }
}

export async function closeWorkbookSession({
  siteId,
  driveId,
  fileId,
  sessionId,
}: {
  siteId: string;
  driveId: string;
  fileId: string;
  sessionId: string;
}): Promise<void> {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const closeSessionUrl = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${fileId}/workbook/closeSession`;
  await axios.post(
    closeSessionUrl,
    {},
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        "workbook-session-id": sessionId,
      },
    },
  );
}

export const evaluateFormulaWithSession = async (params: {
  siteId: string;
  driveId: string;
  fileId: string;
  worksheetName: string;
  sessionId: string;
  formula: string;
}): Promise<EvaluatedCell | null> => {
  const { formula, ...otherParams } = params;
  const valueResponse = await evaluateFormulasWithSession({
    ...otherParams,
    formulas: [formula],
  });
  if (valueResponse == null) {
    return null;
  }
  const evaluated = valueResponse?.values?.[0]?.[0] ?? null;
  if (
    typeof evaluated === "number" ||
    typeof evaluated === "string" ||
    evaluated == null
  ) {
    return { ...valueResponse, evaluated };
  }
  return valueResponse;
};

export const evaluateFormulasWithSession = async ({
  siteId,
  driveId,
  fileId,
  worksheetName,
  sessionId,
  formulas,
}: {
  siteId: string;
  driveId: string;
  fileId: string;
  worksheetName: string;
  sessionId: string;
  formulas: string[];
}): Promise<EvaluatedCell | null> => {
  if (formulas.length === 0) {
    return null;
  }
  try {
    const usedRange = await getUsedRange(
      siteId,
      driveId,
      fileId,
      worksheetName,
    );
    const range = parseExcelRange(usedRange.address);
    const cellStartAddress = `${getColumnLetter(range.end.colIndex + 2)}1`; // +2 = +1 to get the next col, +1 because the function takes a one based column number instead of a 0 based index
    const cellEndAddress = `${getColumnLetter(range.end.colIndex + 2)}${formulas.length}`;
    const cellAddress =
      formulas.length === 1
        ? cellStartAddress
        : `${cellStartAddress}:${cellEndAddress}`;

    await setFormulasInCellForSharepoint({
      siteId,
      driveId,
      fileId,
      worksheetName,
      sessionId,
      cellAddress,
      formulas: formulas.map((val) => [val]),
    });

    const valueResponse = await getCellValue({
      siteId,
      driveId,
      fileId,
      worksheetName,
      sessionId,
      cellAddress,
    });

    // const resetResponse = await setFormulaInCellForSharepoint({
    //   siteId,
    //   driveId,
    //   fileId,
    //   worksheetName,
    //   sessionId,
    //   cellAddress,
    //   formula: '',
    // });
    return valueResponse;
  } catch (error: unknown) {
    Logger.error(
      "eval-formula-in-session-failure",
      {
        error,
        data: { siteId, driveId, fileId, worksheetName, sessionId, formulas },
      },
      "Failed to evaluate formula",
    );
    return null;
  }
};

export const evaluateFormulasWithSessionV2 = async ({
  siteId,
  driveId,
  fileId,
  worksheetName,
  sessionId,
  formulas,
}: {
  siteId: string;
  driveId: string;
  fileId: string;
  worksheetName: string;
  sessionId: string;
  formulas: string[];
}): Promise<(ExcelSingleValue | null)[]> => {
  if (formulas.length === 0) {
    return [];
  }
  try {
    const usedRange = await getUsedRange(
      siteId,
      driveId,
      fileId,
      worksheetName,
    );
    const range = parseExcelRange(usedRange.address);
    const cellStartAddress = `${getColumnLetter(range.end.colIndex + 2)}1`; // +2 = +1 to get the next col, +1 because the function takes a one based column number instead of a 0 based index
    const cellEndAddress = `${getColumnLetter(range.end.colIndex + 2)}${formulas.length}`;
    const cellAddress =
      formulas.length === 1
        ? cellStartAddress
        : `${cellStartAddress}:${cellEndAddress}`;

    await setFormulasInCellForSharepoint({
      siteId,
      driveId,
      fileId,
      worksheetName,
      sessionId,
      cellAddress,
      formulas: formulas.map((val) => [val]),
    });

    const valueResponse = await getCellValue({
      siteId,
      driveId,
      fileId,
      worksheetName,
      sessionId,
      cellAddress,
    });

    const result = getExcelResultFromRawAPIOutput(valueResponse);
    if (result == null) {
      return formulas.map(() => null);
    } else if (result.type === "single-value") {
      return [result];
    } else {
      return result.value
        .flat()
        .map((cellVal) => ({ type: "single-value", value: cellVal }));
    }
  } catch (error: unknown) {
    Logger.error(
      "eval-formula-in-session-failure",
      { error },
      "Failed to evaluate formula",
    );
    return formulas.map(() => null);
  }
};

const uploadFileResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  webUrl: z.string(),
  size: z.number().optional(),
  createdDateTime: z.string().optional(),
  lastModifiedDateTime: z.string().optional(),
});

export const uploadFileByFolderPath = async (
  folderPath: string,
  fileBufferOrStream: Buffer | Readable | ReadableStream,
  fileName: string,
): Promise<z.infer<typeof uploadFileResponseSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `${getDriveBaseURL(DRIVE_POINTER)}/root:/${folderPath}/${fullyEncodeURIComponent(fileName)}:/content`;

  try {
    const response = await axios.put(url, fileBufferOrStream, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/octet-stream",
      },
      responseType: "json",
    });

    const data = uploadFileResponseSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error(
      "upload-file-to-sharepoint-by-folder-path-failure",
      { error },
      "Error uploading file:",
    );
    throw new Error("Failed to upload file");
  }
};

export const uploadFileByFolderId = async (
  folderId: string,
  fileBufferOrStream: Buffer | Readable | ReadableStream,
  fileName: string,
  maxContentLength = Infinity,
  maxBodyLength = Infinity,
): Promise<z.infer<typeof uploadFileResponseSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `${getDriveBaseURL(DRIVE_POINTER)}/items/${folderId}/children/${fullyEncodeURIComponent(fileName)}/content`;

  try {
    const uploadData =
      fileBufferOrStream instanceof ReadableStream
        ? StreamUtil.readableStreamToNodeStream(fileBufferOrStream)
        : fileBufferOrStream;
    const response = await axios.put(url, uploadData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/octet-stream",
      },
      maxContentLength,
      maxBodyLength,
      // eslint-disable-next-line @typescript-eslint/no-unsafe-return
      transformRequest: (x) => x,
    });

    const data = uploadFileResponseSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error(
      "uploadFileByFolderId-failure",
      { error },
      "Error uploading file by folder ID",
    );
    throw new Error("Failed to upload file");
  }
};

export const downloadFileFromSharePoint = async (
  fileId: string, // Use the file's ID to locate it
): Promise<Buffer> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `${getDriveBaseURL(DRIVE_POINTER)}/items/${fileId}/content`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
      responseType: "arraybuffer", // Ensures the binary data is returned as a Buffer
    });

    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument
    return Buffer.from(response.data);
  } catch (error: unknown) {
    Logger.error(
      "downloadFileFromSharePoint-failure",
      { error },
      "Error downloading file from SharePoint:",
    );
    throw new Error("Failed to download file");
  }
};

const rangeSchema = z.object({
  address: z.string(),
  values: z.array(z.array(z.any())).optional(),
  text: z.array(z.array(z.string())).optional(),
});
export const getWorksheetRangeForSharepoint = async (
  siteId: string,
  driveId: string,
  fileId: string,
  worksheetName: string,
  range: string,
): Promise<z.infer<typeof rangeSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${fileId}/workbook/worksheets('${worksheetName}')/range(address='${range}')`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = rangeSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error(
      "getWorksheetRangeForSharepoint-failure",
      { error },
      "Error fetching worksheet range:",
    );
    throw new Error("Failed to fetch worksheet range");
  }
};

const usedRangeSchema = z.object({
  address: z.string(),
  rowCount: z.number(),
  columnCount: z.number(),
  values: z.array(z.array(z.any())).optional(),
});
export const getUsedRange = async (
  siteId: string,
  driveId: string,
  fileId: string,
  worksheetName: string,
): Promise<z.infer<typeof usedRangeSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  // const url = `https://graph.microsoft.com/v1.0/me/drive/items/${fileId}/workbook/worksheets('${worksheetName}')/usedRange`;
  const url = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${fileId}/workbook/worksheets('${fullyEncodeURIComponent(worksheetName)}')/usedRange`;

  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = usedRangeSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error(
      "getUsedRange-failure",
      { error },
      "Error fetching used range:",
    );
    throw new Error("Failed to fetch used range");
  }
};

const formulaEvaluationSchema = z.object({
  value: z.any(),
});
export const evaluateFormulaForSharepoint = async (
  siteId: string,
  driveId: string,
  fileId: string,
  func: string,
  inputData: object,
): Promise<z.infer<typeof formulaEvaluationSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${fileId}/workbook/functions/${func}`;

  try {
    const response = await axios.post(url, inputData, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
    });

    const data = formulaEvaluationSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error(
      "evaluateFormulaForSharepoint-failure",
      { error },
      "Error evaluating formula:",
    );
    return { value: null };
  }
};

const cellValueSchema = z.object({
  address: z.string(),
  values: z.array(z.array(z.any())).optional(),
  text: z.array(z.array(z.string())).optional(),
  formulas: z.array(z.array(z.union([z.string(), z.number()]))).optional(),
  evaluated: z.union([z.number(), z.string()]).optional(),
});
export type EvaluatedCell = z.infer<typeof cellValueSchema>;

export const getCellValue = async ({
  siteId,
  driveId,
  fileId,
  worksheetName,
  sessionId,
  cellAddress,
}: {
  siteId: string;
  driveId: string;
  fileId: string;
  worksheetName: string;
  sessionId: string | null;
  cellAddress: string;
}): Promise<EvaluatedCell> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `${getDriveBaseURL({ siteId, driveId })}/items/${fileId}/workbook/worksheets('${fullyEncodeURIComponent(worksheetName)}')/range(address='${cellAddress}')`;

  const sessionHeader =
    sessionId == null ? {} : { "workbook-session-id": sessionId };
  try {
    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
        ...sessionHeader,
      },
    });

    const data = cellValueSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error(
      "getFormulaCellValueForSharepoint-failure",
      { error },
      "Error fetching cell value",
    );
    throw new Error("Failed to fetch cell value");
  }
};

const setFormulaResponseSchema = z.object({
  address: z.string(),
  values: z.array(z.array(z.any())).optional(),
  formulas: z.array(z.array(z.string())).optional(),
});
export const setFormulaInCellForSharepoint = async (params: {
  siteId: string;
  driveId: string;
  fileId: string;
  worksheetName: string;
  sessionId: string;
  cellAddress: string;
  formula: string;
}): Promise<z.infer<typeof setFormulaResponseSchema>> => {
  const { formula, ...otherParams } = params;
  return await setFormulasInCellForSharepoint({
    ...otherParams,
    formulas: [[formula]],
  });
};

export const setFormulasInCellForSharepoint = async ({
  siteId,
  driveId,
  fileId,
  worksheetName,
  sessionId,
  cellAddress,
  formulas,
}: {
  siteId: string;
  driveId: string;
  fileId: string;
  worksheetName: string;
  sessionId: string;
  cellAddress: string;
  formulas: string[][];
}): Promise<z.infer<typeof setFormulaResponseSchema>> => {
  const accessToken = await MicrosoftGraphAccessTokenSingleton.get();
  const url = `https://graph.microsoft.com/v1.0/sites/${siteId}/drives/${driveId}/items/${fileId}/workbook/worksheets('${fullyEncodeURIComponent(worksheetName)}')/range(address='${cellAddress}')`;

  try {
    const response = await axios.patch(
      url,
      { formulas },
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
          "workbook-session-id": sessionId,
        },
      },
    );

    const data = setFormulaResponseSchema.parse(response.data);
    return data;
  } catch (error: unknown) {
    Logger.error(
      "setFormulasInCellForSharepoint-failure",
      {
        error,
        data: {
          siteId,
          driveId,
          fileId,
          worksheetName,
          sessionId,
          cellAddress,
          formulas,
        },
      },
      "Error setting formula:",
    );
    throw new Error("Failed to set formula");
  }
};

interface AuthResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
}

export class MicrosoftGraphAccessTokenSingleton {
  private static instance: MicrosoftGraphAccessTokenSingleton;
  private token: string | null = null;
  private expiryTime: number | null = null;
  private ongoingRequest: Promise<string> | null = null;

  public static getInstance(): MicrosoftGraphAccessTokenSingleton {
    if (!MicrosoftGraphAccessTokenSingleton.instance) {
      MicrosoftGraphAccessTokenSingleton.instance =
        new MicrosoftGraphAccessTokenSingleton();
    }
    return MicrosoftGraphAccessTokenSingleton.instance;
  }

  public static async get(): Promise<string> {
    return await MicrosoftGraphAccessTokenSingleton.getInstance().getAccessToken();
  }

  // Public method to get the access token
  public async getAccessToken(): Promise<string> {
    const currentTime = Date.now();

    // If token exists and is still valid (less than halfway to expiry), return it
    if (this.token && this.expiryTime && currentTime < this.expiryTime) {
      return this.token;
    }

    // If an API call is already in progress, wait for it to complete
    if (this.ongoingRequest) {
      return this.ongoingRequest;
    }

    // Otherwise, fetch a new token
    this.ongoingRequest = this.fetchAccessToken();
    try {
      const token = await this.ongoingRequest;
      return token;
    } finally {
      // Reset the ongoing request once complete
      this.ongoingRequest = null;
    }
  }

  // Private method to fetch a new access token
  private async fetchAccessToken(): Promise<string> {
    const tokenEndpoint = `https://login.microsoftonline.com/${TENANT_ID}/oauth2/v2.0/token`;

    try {
      const response = await axios.post<AuthResponse>(
        tokenEndpoint,
        new URLSearchParams({
          client_id: CLIENT_ID,
          client_secret: CLIENT_SECRET,
          scope: "https://graph.microsoft.com/.default",
          grant_type: "client_credentials",
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      const { access_token, expires_in } = response.data;

      // Cache the token and set expiry time to halfway to actual expiry
      this.token = access_token;
      this.expiryTime = Date.now() + (expires_in * 1000) / 2; // Halfway to expiry

      return access_token;
    } catch (error: unknown) {
      Logger.error(
        "microsoft-graph-fetchAccessToken-failure",
        { error },
        "Error fetching token:",
      );
      throw new Error("Failed to fetch Microsoft Graph API token");
    }
  }
}

const fullyEncodeURIComponent = (filename: string): string => {
  return filename
    .split("")
    .map((char) =>
      /[a-zA-Z0-9\-_.]/.test(char)
        ? char
        : `%${char.charCodeAt(0).toString(16).toUpperCase()}`,
    )
    .join("");
};
