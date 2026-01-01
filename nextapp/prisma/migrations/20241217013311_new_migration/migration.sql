-- CreateTable
CREATE TABLE "meta_data" (
    "project_id" INTEGER NOT NULL,
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL DEFAULT '{}'
);

-- CreateIndex
CREATE UNIQUE INDEX "meta_data_project_id_key_key" ON "meta_data"("project_id", "key");

-- AddForeignKey
ALTER TABLE "meta_data" ADD CONSTRAINT "meta_data_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
