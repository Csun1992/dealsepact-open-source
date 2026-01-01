import Sentry from "~/lib/utils/compatible-sentry/sentry";
import {
  getPgBossInstance,
  startJobHandlers,
} from "~/server/pg-boss/job-config";

if (process.env.NODE_ENV !== "development") {
  Sentry.init({
    dsn: "https://37ad212d06a297a7520e6e6fe8162a29@o4508413701128192.ingest.us.sentry.io/4508413702897664",

    // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
    tracesSampleRate: 1,

    debug: false,
  });
}

export default async function main() {
  const boss = await getPgBossInstance();
  await startJobHandlers();
  console.log("All job handlers initialized. Looping and polling job queue...");

  const shutdown = async () => {
    console.log("Shutting down pg-boss...");
    await boss.stop();
    console.log("pg-boss stopped. Exiting process.");
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  while (true) {
    await new Promise((resolve) => setTimeout(resolve, 10000));
  }
}
