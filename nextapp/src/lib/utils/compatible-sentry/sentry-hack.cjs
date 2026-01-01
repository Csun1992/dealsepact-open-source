const isNextJs = process.env.NEXT_RUNTIME != null;

// Use require to load the appropriate Sentry package based on the environment.
// We need this because @sentry/nextjs doesnt work in pgboss

let HACK_Sentry_HACK_DO_NOT_USE;
if (isNextJs) {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  HACK_Sentry_HACK_DO_NOT_USE = require("@sentry/nextjs");
} else {
  // We need to eval the require so webpack doesn't include @sentry/node in client builds.
  // Including this will break things in the client.
  HACK_Sentry_HACK_DO_NOT_USE = eval("require('@sentry/node')");
}

module.exports = HACK_Sentry_HACK_DO_NOT_USE;
