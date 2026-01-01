// This file configures the initialization of Sentry on the server.
// The config you add here will be used whenever the server handles a request.
// https://docs.sentry.io/platforms/javascript/guides/nextjs/

import * as Sentry from "~/lib/utils/compatible-sentry/sentry";

if (process.env.NODE_ENV !== "development") {
  Sentry.init({
    dsn: "https://37ad212d06a297a7520e6e6fe8162a29@o4508413701128192.ingest.us.sentry.io/4508413702897664",

    // Define how likely traces are sampled. Adjust this value in production, or use tracesSampler for greater control.
    tracesSampleRate: 1,

    // Setting this option to true will print useful information to the console while you're setting up Sentry.
    debug: false,
  });
}
