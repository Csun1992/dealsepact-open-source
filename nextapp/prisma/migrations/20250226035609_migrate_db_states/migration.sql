UPDATE project
SET state = CASE 
    WHEN (SELECT COUNT(*) FROM file WHERE file.project_id = project.id) = 0 
         THEN 'CREATED'::"ProjectState"
    ELSE 'INDEXING'::"ProjectState"
END
WHERE state = 'NOT_READY'::"ProjectState";
