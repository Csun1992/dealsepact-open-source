UPDATE project
SET website_url = COALESCE(
  (SELECT f.name
   FROM file f
   WHERE f.project_id = project.id
     AND f.mime_type = 'ROOT_WEBPAGE'
   LIMIT 1),
  'https://dealspect.com'
);

-- AlterTable
ALTER TABLE "project" ALTER COLUMN "website_url" SET NOT NULL;
