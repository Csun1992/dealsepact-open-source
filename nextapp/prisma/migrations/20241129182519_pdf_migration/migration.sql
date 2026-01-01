-- CreateTable
CREATE TABLE "document_text" (
    "id" SERIAL NOT NULL,
    "file_id" INTEGER NOT NULL,
    "project_id" INTEGER NOT NULL,
    "text" TEXT NOT NULL,

    CONSTRAINT "document_text_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "document_text_project_id_file_id_key" ON "document_text"("project_id", "file_id");

-- AddForeignKey
ALTER TABLE "document_text" ADD CONSTRAINT "document_text_file_id_fkey" FOREIGN KEY ("file_id") REFERENCES "file"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "document_text" ADD CONSTRAINT "document_text_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
