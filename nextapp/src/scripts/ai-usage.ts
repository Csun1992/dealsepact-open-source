import { convertToPaddedMarkdownTable } from "~/lib/utils/workbook";
import { prisma } from "~/server/db";

export default async function main() {
  const rows = await prisma.$queryRaw`
SELECT
    -- project_id,
    purpose,
    response->>'model' AS model,
    COUNT(*) AS total_calls,
    SUM((response->'usage'->>'prompt_tokens')::int) AS total_prompt_tokens,
    SUM((response->'usage'->>'completion_tokens')::int) AS total_completion_tokens,
    ROUND(AVG(duration_ms)::numeric / 1000, 1) AS avg_duration_seconds,
    ROUND(
        (
            -- Input token cost
            SUM(
              (response->'usage'->>'prompt_tokens')::int
              * CASE
                  WHEN response->>'model' IN ('gpt-4o', 'gpt-4o-2024-11-20', 'gpt-4o-2024-08-06') THEN 2.50
                  WHEN response->>'model' = 'gpt-4o-audio-preview' THEN 100.00
                  WHEN response->>'model' IN ('gpt-4o-mini', 'gpt-4o-mini-2024-07-18') THEN 0.15
                  WHEN response->>'model' IN ('o1', 'o1-2024-12-17', 'o1-preview', 'o1-preview-2024-09-12') THEN 15.00
                  WHEN response->>'model' = 'o1-mini' THEN 3.00
                  ELSE 0.00 -- Default for unknown models
              END
            ) / 1000000.0
            +
            -- Output token cost
            SUM(
              (response->'usage'->>'completion_tokens')::int
              * CASE
                  WHEN response->>'model' IN ('gpt-4o', 'gpt-4o-2024-11-20', 'gpt-4o-2024-08-06') THEN 10.00
                  WHEN response->>'model' = 'gpt-4o-audio-preview' THEN 200.00
                  WHEN response->>'model' IN ('gpt-4o-mini', 'gpt-4o-mini-2024-07-18') THEN 0.60
                  WHEN response->>'model' IN ('o1', 'o1-2024-12-17', 'o1-preview', 'o1-preview-2024-09-12') THEN 60.00
                  WHEN response->>'model' = 'o1-mini' THEN 12.00
                  ELSE 0.00 -- Default for unknown models
              END
            ) / 1000000.0
        )::numeric,
        4
    ) AS total_cost_usd
FROM ai_call
GROUP BY 1, 2
ORDER BY purpose, model;
;
`;

  if (!(rows instanceof Array)) {
    throw new Error(`Expected Array result but got ${typeof rows}`);
  }

  if (rows.length === 0) {
    throw new Error("Got no results");
  }

  const rowObjects = rows.map((row) => row as object);

  const headers = Object.keys(rowObjects[0]!);
  const tableData = [
    headers,
    // @ts-ignore
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    ...rowObjects.map((row) => headers.map((key) => row[key]!)),
  ];

  const markdownTable = convertToPaddedMarkdownTable(tableData);
  console.log(markdownTable);
}
