import fs from "fs";
import path from "path";
import { exit } from "process";

import { config } from "dotenv";
import nodeFetch from "node-fetch";
import type { RequestInfo, RequestInit } from "node-fetch";
import { fileURLToPath } from "url";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* @ts-expect-error This is needed to hack fetch for scripts */
global.fetch = (url: URL | RequestInfo, init?: RequestInit) => {
  const DEV_HOST = "http://localhost:3000";
  if (typeof url === "string" && url.startsWith("/")) {
    url = `${DEV_HOST}${url.toString()}`;
  }
  return nodeFetch(url, init);
};

const getHelpMessage = (scripts: string[], initialMessageOverride?: string) =>
  `
${
  initialMessageOverride == null
    ? "To run scripts run `npm script <SCRIPT_NAME>`."
    : ""
}
${initialMessageOverride ? initialMessageOverride : ""}

Available scripts:
${scripts.map((s) => `  ${s}`).join("\n")}
`.trim();

function logHelpMessageAndReturnError(initialMessageOverride?: string) {
  const scripts = getAvailableScripts(__dirname);
  console.log(getHelpMessage(scripts, initialMessageOverride));
  return 1;
}

function getAvailableScripts(dirname: string): string[] {
  const files = fs
    .readdirSync(dirname)
    .map((item) => {
      const itemPath = path.join(dirname, item);
      if (item.startsWith("utils")) {
        // Skip scripts/utils directory
        return [];
      }
      if (
        fs.statSync(itemPath).isFile() &&
        itemPath != __filename &&
        !item.endsWith(".d.ts") &&
        item.endsWith(".ts")
      ) {
        return [
          itemPath
            .split(__dirname + "/")
            .at(-1)!
            .replace(".ts", ""),
        ];
      }
      if (fs.statSync(itemPath).isDirectory()) {
        return getAvailableScripts(itemPath);
      }
      return [];
    })
    .flat();
  return files;
}

async function main() {
  if (process.argv.length < 3) {
    return logHelpMessageAndReturnError();
  }
  config();
  const scriptName = process.argv[2];
  let script;
  try {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const imported = await import(`./${scriptName}.ts`);
    // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
    script = imported.default as () => void | Promise<void>;
    if (typeof script !== "function") {
      console.error(
        `Failed to load main function from ${scriptName}. Did you remember to export it as default?`,
      );
      exit();
    }
  } catch (e) {
    logHelpMessageAndReturnError(`Failed to load script "${scriptName}"`);
    if (e instanceof Error && e.stack?.includes("ERR_MODULE_NOT_FOUND")) {
      return;
    }
    console.error(e);
    return;
  }

  const shutdown = async () => {
    const { prisma } = await import("~/server/db");
    await prisma.$disconnect();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  try {
    const res = script();
    if (res instanceof Promise) {
      await res;
    }
  } catch (e) {
    console.error("Failed to run script");
    console.error(e);
  } finally {
    await shutdown();
  }
}

void main();
