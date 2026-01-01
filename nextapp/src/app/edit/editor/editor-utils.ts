"use client";

import { useSearchParams } from "next/navigation";
import { z } from "zod";

const editorTypeSchema = z.enum(["toast", "pptx", "docx"]);
export function useEditorMode(): z.infer<typeof editorTypeSchema> {
  const searchParams = useSearchParams();
  return editorTypeSchema.safeParse(searchParams.get("editor"))?.data ?? "pptx";
}
