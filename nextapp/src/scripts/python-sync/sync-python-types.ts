import * as fs from "fs/promises";
import { promisify } from "util";
import { exec as execCallback } from "child_process";
import { zodToJsonSchema } from "zod-to-json-schema";
import syncSchemas from "~/lib/types/synced/sync-schemas";
import path from "path";
import { fileURLToPath } from "url";

const exec = promisify(execCallback);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const GENERATED_SCHEMA_JSON_FILES_DIRPATH = path.join(__dirname, "generated");
const GENERATED_PYDANTIC_FILES_DIRPATH = "../flaskapp/app/ts_sync/generated";

export default async function main() {
  try {
    // 1. Ensure "./generated" exists (create if missing)
    await fs.mkdir(GENERATED_SCHEMA_JSON_FILES_DIRPATH, { recursive: true });

    // 2. Convert each schema to JSON Schema and write the file
    for (const [fileName, { schema, definitions }] of Object.entries(
      syncSchemas,
    )) {
      const jsonSchema = zodToJsonSchema(schema, {
        name: fileName,
        $refStrategy: "root",
        definitions,
      });

      const outputPath = path.join(
        GENERATED_SCHEMA_JSON_FILES_DIRPATH,
        `${fileName}.json`,
      );
      await fs.writeFile(
        outputPath,
        JSON.stringify(jsonSchema, null, 2),
        "utf8",
      );
      console.log(`Wrote JSON Schema for "${fileName}" to ${outputPath}`);
    }

    try {
      await fs.rm(GENERATED_PYDANTIC_FILES_DIRPATH, { recursive: true });
    } catch {}
    await fs.mkdir(GENERATED_PYDANTIC_FILES_DIRPATH, { recursive: true });

    // 3. Call datamodel-codegen on each file
    for (const schemaName of Object.keys(syncSchemas)) {
      const inputPath = path.join(
        GENERATED_SCHEMA_JSON_FILES_DIRPATH,
        `${schemaName}.json`,
      );
      const outputPath = path.join(
        GENERATED_PYDANTIC_FILES_DIRPATH,
        `${schemaName}.py`,
      );

      const command = [
        "datamodel-codegen",
        `--input ${inputPath}`,
        "--input-file-type jsonschema",
        `--output ${outputPath}`,
        "--output-model-type pydantic_v2.BaseModel",
        "--target-python-version 3.12",
        "--use-standard-collections",
        "--use-union-operator",
        "--disable-timestamp",
      ].join(" ");

      console.log(`Running: ${command}`);
      const { stdout, stderr } = await exec(command);
      if (stdout) console.log(stdout);
      if (stderr) console.error(stderr);

      console.log(
        `Generated Pydantic model for "${schemaName}" at ${outputPath}`,
      );
    }

    console.log("All schemas processed successfully!");
  } catch (error) {
    console.error("Error during schema generation:", error);
  }
}
