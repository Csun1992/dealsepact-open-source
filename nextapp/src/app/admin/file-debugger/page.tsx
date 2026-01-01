import { z } from "zod";
import { getFolderPathString } from "~/lib/utils/file-utils";
import { DRIVE_ID, getFileMetadata, SITE_ID } from "~/server/3p/microsoft";
import { serversideAdminRequired } from "~/server/auth/util";
import { prisma } from "~/server/db";
import { ReindexFileButton } from "./components";

const paramsSchema = z.object({
  fileId: z.coerce.number(),
});

export default async function FileDebuggerPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | undefined>>;
}) {
  await serversideAdminRequired();
  const params = paramsSchema.parse(await searchParams);
  const file = await prisma.file.findUniqueOrThrow({
    where: { id: params.fileId },
    include: { folder: true },
  });
  const [folderPath, documentTextsWithChunks, driveMetadata] =
    await Promise.all([
      getFolderPathString(prisma, file.folder),
      prisma.documentText.findMany({
        where: { file_id: file.id },
        include: { chunks: { select: { id: true, text: true, type: true } } },
      }),
      getFileMetadata({
        siteId: SITE_ID,
        driveId: DRIVE_ID,
        itemId: file.sharepoint_id,
      }),
    ]);

  return (
    <main className="flex min-h-screen flex-col items-center bg-[#f9f9f9] text-black">
      <div className="px-4 py-12">
        <div className="flex flex-row justify-between pb-12">
          <h1 className="text-4xl font-extrabold">File Debugger</h1>
          <ReindexFileButton file={file} />
        </div>
        <div className="my-4 rounded-lg border bg-white px-4 py-8">
          <div className="text-xl">
            #{file.id} - {folderPath}/<b>{file.name}</b>
          </div>
          <div>{file.mime_type}</div>
          <div>
            <a
              href={driveMetadata.webUrl}
              target="_blank"
              className="text-clickable underline"
            >
              Sharepoint ID: {file.sharepoint_id}
            </a>
          </div>
          <div>Project ID: {file.project_id}</div>
        </div>
        {documentTextsWithChunks.map(({ chunks, ...documentText }) => {
          return (
            <div
              key={documentText.id}
              className="my-4 rounded-lg border bg-white px-4 py-8"
            >
              <h2 className="pb-4 text-2xl font-extrabold">Document Text</h2>
              <pre className="m-2 max-w-3xl whitespace-pre-wrap rounded-md border-2 p-4">
                {JSON.stringify(documentText, null, 2)}
              </pre>
              <div className="py-12">
                <h2 className="pb-4 text-2xl font-extrabold">Text Chunks</h2>
                <table>
                  <thead>
                    <tr className="text-lg font-bold">
                      <th className="border px-4 py-2">ID</th>
                      <th className="border px-4 py-2">Type</th>
                      <th className="border px-4 py-2">Text</th>
                    </tr>
                  </thead>
                  <tbody>
                    {chunks.map((chunk) => (
                      <tr key={chunk.id} className="border-b py-2">
                        <td className="border px-4 py-2">{chunk.id}</td>
                        <td className="border px-4 py-2">{chunk.type}</td>
                        <td className="max-w-2xl border px-4 py-2">
                          {chunk.text}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
