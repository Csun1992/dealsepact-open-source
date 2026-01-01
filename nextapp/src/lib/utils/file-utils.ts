import JSZip, { type JSZipObject } from "jszip";
import { trimSuffix } from "./utils";
import type { PrismaClient, Folder } from "@prisma/client";

export async function getFolderPathString(db: PrismaClient, folder: Folder) {
  let folderPointer = folder;
  const path = [];
  path.push(folderPointer.name);
  while (folderPointer.parent_id != null) {
    folderPointer = await db.folder.findUniqueOrThrow({
      where: { id: folderPointer.parent_id },
    });
    path.push(folderPointer.name);
  }
  return "/" + path.reverse().join("/");
}

type FileCallback = (
  relativePath: string[],
  file: JSZipObject,
) => Promise<void>;

export class RecursiveZipIterator {
  private zipData: Buffer;
  private files: { relativePath: string[]; file: JSZipObject }[];

  private constructor(zipData: Buffer) {
    this.zipData = zipData;
    this.files = [];
  }

  static async create(zipData: Buffer) {
    const iterator = new RecursiveZipIterator(zipData);
    await iterator.load();
    return iterator;
  }

  /**
   * Load and process the root zip file.
   */
  private async load(): Promise<void> {
    const rootZip = new JSZip();
    const zipContents = await rootZip.loadAsync(this.zipData);
    await this.processZip(zipContents, []);
  }

  /**
   * Recursively process a zip file, extracting files and handling nested zips.
   * @param zip - The current JSZip instance.
   * @param basePath - The base path for the current level of the zip hierarchy.
   */
  private async processZip(zip: JSZip, basePath: string[]): Promise<void> {
    for (const [relativePath, file] of Object.entries(zip.files)) {
      const currentPath = [
        ...basePath,
        ...relativePath
          .split("/")
          .filter(Boolean)
          .filter((f) => f !== file.name),
      ];

      if (file.dir) continue; // Skip directories

      if (file.name.endsWith(".zip")) {
        // Handle nested zip files
        const innerZipData = await file.async("nodebuffer");
        const innerZip = new JSZip();
        await innerZip.loadAsync(innerZipData);
        await this.processZip(innerZip, [
          ...currentPath,
          trimSuffix(file.name, ".zip"),
        ]);
      } else {
        // Add non-zip file to the processing list
        this.files.push({ relativePath: currentPath, file });
      }
    }
  }

  /**
   * Execute a callback for each file in the zip archive, including files in nested zips.
   * @param callback - Function to execute for each file.
   */
  async forEach(callback: FileCallback): Promise<void> {
    for (const { relativePath, file } of this.files) {
      await callback(relativePath, file);
    }
  }
}
