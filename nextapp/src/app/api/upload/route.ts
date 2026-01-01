import { type NextApiRequest, type NextApiResponse } from "next";
import { NextResponse } from "next/server";
import StreamUtil from "~/lib/utils/stream-util";
import {
  getOrCreateRootFolder,
  uploadFile,
  upsertDirectoriesToPath,
} from "~/server/api/routers/files";
import { auth } from "~/server/auth";
import { prisma } from "~/server/db";
import { uploadFileQuerySchema } from "./types";
import Logger from "~/server/utils/logger";
import { type z } from "zod";
import { GIGABYTE_BYTES, strTrim } from "~/lib/utils/utils";

// NOTE: client_max_body_size in Nginx will block request sizes if they are too big.
const MAX_FILE_SIZE_BYTES = 2 * GIGABYTE_BYTES;

export async function POST(req: NextApiRequest, res: NextApiResponse) {
  try {
    return await _POST(req, res);
  } catch (error) {
    Logger.error(`api-error-catch-all`, {
      error,
      data: { url: req.url ?? null },
    });
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

function parseQueryParams<T extends z.ZodType<unknown, z.ZodTypeDef, unknown>>(
  reqUrl: string | undefined,
  schema: T,
): z.infer<T> | null {
  try {
    const searchParams = new URL(reqUrl ?? "").searchParams;

    const paramsObject: Record<string, string> = {};
    searchParams.forEach((value, key) => {
      paramsObject[key] = value;
    });

    return schema.parse(paramsObject); // Ensures type inference
  } catch {
    return null;
  }
}

async function _POST(req: NextApiRequest, res: NextApiResponse) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json({ error: `Unauthorized` }, { status: 401 });
  }

  const queryParams = parseQueryParams(req.url, uploadFileQuerySchema);
  if (queryParams == null) {
    return NextResponse.json(
      { error: `Invalid query string` },
      { status: 400 },
    );
  }

  const { folderPath, fileName, projectIdString, mimeType, sizeBytes } =
    queryParams;

  const projectId = Number.parseInt(projectIdString);
  const project = await prisma.project.findUnique({
    where: {
      user_id: session.user.id,
      id: projectId,
    },
  });
  if (project == null) {
    return NextResponse.json(
      { error: `Invalid projectId ${projectId}` },
      { status: 400 },
    );
  }

  const fileStream = req.body;
  if (!(fileStream instanceof ReadableStream)) {
    return NextResponse.json(
      { error: "Bad request body. Expecting a readable stream of bytes." },
      { status: 400 },
    );
  }

  const declaredFileSizeBytes = parseInt(sizeBytes);
  if (declaredFileSizeBytes > MAX_FILE_SIZE_BYTES) {
    return NextResponse.json({ error: "File too large" }, { status: 413 });
  }

  const [countingStream, uploadStream] = fileStream.tee();

  let actualBytesRead = 0;
  void StreamUtil.iterateChunks(countingStream, async (chunk) => {
    actualBytesRead += chunk.length;

    if (actualBytesRead > MAX_FILE_SIZE_BYTES) {
      res.status(413).json({ error: "File size exceeds the limit" });
      await countingStream.cancel();
      await uploadStream.cancel();
    }
  });

  const rootFolder = await getOrCreateRootFolder(prisma, project);
  const folderPathTrimmed = strTrim(strTrim(folderPath, "."), "/");
  const folder = await upsertDirectoriesToPath(
    prisma,
    project,
    rootFolder,
    folderPathTrimmed.length > 0 ? folderPathTrimmed.split("/") : [],
  );
  await uploadFile(
    prisma,
    project,
    {
      name: fileName,
      binaryData: uploadStream,
      sizeBytes: declaredFileSizeBytes,
      folder,
      mimeType,
    },
    { triggerPostProcessing: false, duplicateFilenameStrategy: "replace" },
  );

  return NextResponse.json({ success: true, rootFolderId: rootFolder.id });
}
