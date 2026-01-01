-- CreateTable
CREATE TABLE "gen_doc_section" (
    "id" SERIAL NOT NULL,
    "project_id" INTEGER NOT NULL,
    "sort_order" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "narrative" TEXT NOT NULL,
    "sources" JSONB[],
    "markdown_content" TEXT NOT NULL,

    CONSTRAINT "gen_doc_section_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "gen_doc_section" ADD CONSTRAINT "gen_doc_section_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
