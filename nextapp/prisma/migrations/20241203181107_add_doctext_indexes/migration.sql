-- AlterTable
ALTER TABLE "document_text" ADD COLUMN     "data" JSONB NOT NULL DEFAULT '{}',
ADD COLUMN     "page_number" INTEGER NOT NULL DEFAULT -1;

-- AlterTable
ALTER TABLE "text_chunk" ADD COLUMN     "document_text_id" INTEGER;

-- AddForeignKey
ALTER TABLE "text_chunk" ADD CONSTRAINT "text_chunk_document_text_id_fkey" FOREIGN KEY ("document_text_id") REFERENCES "document_text"("id") ON DELETE CASCADE ON UPDATE CASCADE;
