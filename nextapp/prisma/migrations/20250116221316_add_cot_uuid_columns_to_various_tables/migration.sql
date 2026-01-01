-- AlterTable
ALTER TABLE "answer" ADD COLUMN     "chain_of_thought_uuid" UUID;

-- AlterTable
ALTER TABLE "document_text" ADD COLUMN     "chain_of_thought_uuid" UUID;

-- AlterTable
ALTER TABLE "file" ADD COLUMN     "chain_of_thought_uuid" UUID;

-- AlterTable
ALTER TABLE "gen_doc_section" ADD COLUMN     "chain_of_thought_uuid" UUID;

-- AlterTable
ALTER TABLE "meta_data" ADD COLUMN     "chain_of_thought_uuid" UUID;
