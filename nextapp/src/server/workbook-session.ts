import ExcelJS, { type Workbook } from "exceljs";
import type { File } from "@prisma/client";
import {
  closeWorkbookSession,
  downloadFileFromSharePoint,
  DRIVE_ID,
  SITE_ID,
  startWorkbookSession,
} from "./3p/microsoft";

export class WorkbookSession {
  private constructor(
    public file: File,
    public workbook: Workbook,
  ) {}

  static async open(file: File) {
    const binary = await downloadFileFromSharePoint(file.sharepoint_id);
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.load(binary);
    return new WorkbookSession(file, workbook);
  }

  async withRemoteSession<T>(
    func: (sessionData: {
      siteId: string;
      driveId: string;
      fileId: string;
      sessionId: string;
    }) => Promise<T>,
  ) {
    const session = await startWorkbookSession({
      siteId: SITE_ID,
      driveId: DRIVE_ID,
      fileId: this.file.sharepoint_id,
    });
    if (session == null) {
      console.error("Failed to start workbook session for", this.file.name);
      return null;
    }
    const result = await func({
      siteId: SITE_ID,
      driveId: DRIVE_ID,
      fileId: this.file.sharepoint_id,
      sessionId: session.id,
    });
    await closeWorkbookSession({
      siteId: SITE_ID,
      driveId: DRIVE_ID,
      fileId: this.file.sharepoint_id,
      sessionId: session.id,
    });
    return result;
  }
}
