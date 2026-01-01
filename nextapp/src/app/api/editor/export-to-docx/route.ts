import { NextResponse } from "next/server";
import * as fs from "fs/promises";
import path from "path";
import { exec } from "child_process";
import { promisify } from "util";
import {
  HTTP_STATUS_400_BAD_REQUEST,
  HTTP_STATUS_401_UNAUTHORIZED,
  HTTP_STATUS_500_INTERNAL_SERVER_ERROR,
} from "~/lib/utils/http-status-codes";
import Logger from "~/server/utils/logger";
import { auth } from "~/server/auth";

const execAsync = promisify(exec);

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user) {
    return NextResponse.json(
      { error: `Unauthorized` },
      { status: HTTP_STATUS_401_UNAUTHORIZED },
    );
  }

  try {
    const htmlContent = await req.text();

    if (!htmlContent) {
      return NextResponse.json(
        { error: "Invalid HTML content in request body." },
        { status: HTTP_STATUS_400_BAD_REQUEST },
      );
    }

    const tempDir = "/tmp";
    const baseFileName = `html2docx-${Date.now()}`;
    const inputFilePath = path.join(tempDir, `${baseFileName}.html`);
    const outputFilePath = path.join(tempDir, `${baseFileName}.docx`);

    try {
      await fs.access(tempDir);
    } catch {
      await fs.mkdir(tempDir, { recursive: true });
    }

    await fs.writeFile(inputFilePath, htmlContent, "utf-8");
    const command = `pandoc "${inputFilePath}" -o "${outputFilePath}"`;

    const { stdout, stderr } = await execAsync(command);
    try {
      await fs.access(outputFilePath);
    } catch (error) {
      Logger.error("failed-to-export-docx-pandoc-failure", {
        error,
        data: { stdout, stderr },
      });
      return NextResponse.json(
        { error: "Failed to generate DOCX file." },
        { status: HTTP_STATUS_500_INTERNAL_SERVER_ERROR },
      );
    }

    const docxBuffer = await fs.readFile(outputFilePath);

    await fs.unlink(inputFilePath);
    await fs.unlink(outputFilePath);

    return new NextResponse(docxBuffer, {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="converted.docx"`,
      },
    });
  } catch (error) {
    console.error("Error during conversion:", error);
    return NextResponse.json(
      { error: "Internal server error during conversion." },
      { status: HTTP_STATUS_500_INTERNAL_SERVER_ERROR },
    );
  }
}
