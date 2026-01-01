// eslint-disable-next-line no-restricted-imports
import type * as SentryNextjs from "@sentry/nextjs";
import * as _Sentry from "./sentry-hack.cjs";

type SentryType = typeof SentryNextjs;
const Sentry = ("default" in _Sentry ? _Sentry.default : _Sentry) as SentryType;

export default Sentry;
export const captureException = Sentry.captureException;
export const httpIntegration = Sentry.httpIntegration;
export const nativeNodeFetchIntegration = Sentry.nativeNodeFetchIntegration;
export const fsIntegration = Sentry.fsIntegration;
export const consoleIntegration = Sentry.consoleIntegration;
export const nodeContextIntegration = Sentry.nodeContextIntegration;
export const contextLinesIntegration = Sentry.contextLinesIntegration;
export const localVariablesIntegration = Sentry.localVariablesIntegration;
export const modulesIntegration = Sentry.modulesIntegration;
export const onUncaughtExceptionIntegration =
  Sentry.onUncaughtExceptionIntegration;
export const onUnhandledRejectionIntegration =
  Sentry.onUnhandledRejectionIntegration;
export const anrIntegration = Sentry.anrIntegration;
// export const disableAnrDetectionForCallback =
//   Sentry.disableAnrDetectionForCallback;
export const expressErrorHandler = Sentry.expressErrorHandler;
export const expressIntegration = Sentry.expressIntegration;
export const setupExpressErrorHandler = Sentry.setupExpressErrorHandler;
export const fastifyIntegration = Sentry.fastifyIntegration;
export const setupFastifyErrorHandler = Sentry.setupFastifyErrorHandler;
export const graphqlIntegration = Sentry.graphqlIntegration;
export const kafkaIntegration = Sentry.kafkaIntegration;
export const lruMemoizerIntegration = Sentry.lruMemoizerIntegration;
export const mongoIntegration = Sentry.mongoIntegration;
export const mongooseIntegration = Sentry.mongooseIntegration;
export const mysqlIntegration = Sentry.mysqlIntegration;
export const mysql2Integration = Sentry.mysql2Integration;
export const redisIntegration = Sentry.redisIntegration;
export const nestIntegration = Sentry.nestIntegration;
export const setupNestErrorHandler = Sentry.setupNestErrorHandler;
export const postgresIntegration = Sentry.postgresIntegration;
export const prismaIntegration = Sentry.prismaIntegration;
export const hapiIntegration = Sentry.hapiIntegration;
export const setupHapiErrorHandler = Sentry.setupHapiErrorHandler;
export const koaIntegration = Sentry.koaIntegration;
export const setupKoaErrorHandler = Sentry.setupKoaErrorHandler;
export const connectIntegration = Sentry.connectIntegration;
export const setupConnectErrorHandler = Sentry.setupConnectErrorHandler;
export const spotlightIntegration = Sentry.spotlightIntegration;
export const knexIntegration = Sentry.knexIntegration;
export const tediousIntegration = Sentry.tediousIntegration;
export const genericPoolIntegration = Sentry.genericPoolIntegration;
export const dataloaderIntegration = Sentry.dataloaderIntegration;
export const amqplibIntegration = Sentry.amqplibIntegration;
export const childProcessIntegration = Sentry.childProcessIntegration;
export const processThreadBreadcrumbIntegration =
  Sentry.processThreadBreadcrumbIntegration;
export const SentryContextManager = Sentry.SentryContextManager;
export const generateInstrumentOnce = Sentry.generateInstrumentOnce;
export const getDefaultIntegrations = Sentry.getDefaultIntegrations;
export const getDefaultIntegrationsWithoutPerformance =
  Sentry.getDefaultIntegrationsWithoutPerformance;
export const init = Sentry.init;
export const initWithoutDefaultIntegrations =
  Sentry.initWithoutDefaultIntegrations;
export const validateOpenTelemetrySetup = Sentry.validateOpenTelemetrySetup;
export const initOpenTelemetry = Sentry.initOpenTelemetry;
export const preloadOpenTelemetry = Sentry.preloadOpenTelemetry;
export const getAutoPerformanceIntegrations =
  Sentry.getAutoPerformanceIntegrations;
export const defaultStackParser = Sentry.defaultStackParser;
export const getSentryRelease = Sentry.getSentryRelease;
export const createGetModuleFromFilename = Sentry.createGetModuleFromFilename;
export const makeNodeTransport = Sentry.makeNodeTransport;
export const NodeClient = Sentry.NodeClient;

// ------ "cron" sub-object ------
// WARNING: THIS FAILS IN PGBOSS - DO NOT UNCOMMENT WITHOUT TESTING PG BOSS
// export const cron = Sentry.cron;
// export const instrumentCron = Sentry.cron.instrumentCron;
// export const instrumentNodeCron = Sentry.cron.instrumentNodeCron;
// export const instrumentNodeSchedule = Sentry.cron.instrumentNodeSchedule;

// ------ misc constants ------
export const DEFAULT_USER_INCLUDES = Sentry.DEFAULT_USER_INCLUDES;
export const SDK_VERSION = Sentry.SDK_VERSION;
export const SEMANTIC_ATTRIBUTE_SENTRY_OP = Sentry.SEMANTIC_ATTRIBUTE_SENTRY_OP;
export const SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN =
  Sentry.SEMANTIC_ATTRIBUTE_SENTRY_ORIGIN;
export const SEMANTIC_ATTRIBUTE_SENTRY_SAMPLE_RATE =
  Sentry.SEMANTIC_ATTRIBUTE_SENTRY_SAMPLE_RATE;
export const SEMANTIC_ATTRIBUTE_SENTRY_SOURCE =
  Sentry.SEMANTIC_ATTRIBUTE_SENTRY_SOURCE;

// ------ top-level classes & functions ------
export const Scope = Sentry.Scope;
export const addBreadcrumb = Sentry.addBreadcrumb;
export const addEventProcessor = Sentry.addEventProcessor;
export const addIntegration = Sentry.addIntegration;
export const addRequestDataToEvent = Sentry.addRequestDataToEvent;
export const captureCheckIn = Sentry.captureCheckIn;
export const captureConsoleIntegration = Sentry.captureConsoleIntegration;
export const captureEvent = Sentry.captureEvent;
export const captureFeedback = Sentry.captureFeedback;
export const captureMessage = Sentry.captureMessage;
export const captureSession = Sentry.captureSession;
export const close = Sentry.close;
export const createTransport = Sentry.createTransport;
export const debugIntegration = Sentry.debugIntegration;
export const dedupeIntegration = Sentry.dedupeIntegration;
export const endSession = Sentry.endSession;
export const extraErrorDataIntegration = Sentry.extraErrorDataIntegration;
export const extractRequestData = Sentry.extractRequestData;
export const flush = Sentry.flush;
export const functionToStringIntegration = Sentry.functionToStringIntegration;
export const getActiveSpan = Sentry.getActiveSpan;
export const getClient = Sentry.getClient;
export const getCurrentHub = Sentry.getCurrentHub;
export const getCurrentScope = Sentry.getCurrentScope;
export const getGlobalScope = Sentry.getGlobalScope;
export const getIsolationScope = Sentry.getIsolationScope;
export const getRootSpan = Sentry.getRootSpan;
export const getSpanDescendants = Sentry.getSpanDescendants;
export const getSpanStatusFromHttpCode = Sentry.getSpanStatusFromHttpCode;
export const getTraceData = Sentry.getTraceData;
export const getTraceMetaTags = Sentry.getTraceMetaTags;
export const inboundFiltersIntegration = Sentry.inboundFiltersIntegration;
export const isInitialized = Sentry.isInitialized;
export const lastEventId = Sentry.lastEventId;
export const linkedErrorsIntegration = Sentry.linkedErrorsIntegration;

// ------ "metrics" sub-object ------
export const metrics = Sentry.metrics;
export function increment(
  ...args: Parameters<typeof Sentry.metrics.increment>
): ReturnType<typeof Sentry.metrics.increment> {
  return Sentry.metrics.increment(...args);
}
export function distribution(
  ...args: Parameters<typeof Sentry.metrics.distribution>
): ReturnType<typeof Sentry.metrics.distribution> {
  return Sentry.metrics.distribution(...args);
}
export function set(
  ...args: Parameters<typeof Sentry.metrics.set>
): ReturnType<typeof Sentry.metrics.set> {
  return Sentry.metrics.set(...args);
}
export function gauge(
  ...args: Parameters<typeof Sentry.metrics.gauge>
): ReturnType<typeof Sentry.metrics.gauge> {
  return Sentry.metrics.gauge(...args);
}
export function timing(
  ...args: Parameters<typeof Sentry.metrics.timing>
): ReturnType<typeof Sentry.metrics.timing> {
  return Sentry.metrics.timing(...args);
}
export function getMetricsAggregatorForClient(
  ...args: Parameters<typeof Sentry.metrics.getMetricsAggregatorForClient>
): ReturnType<typeof Sentry.metrics.getMetricsAggregatorForClient> {
  return Sentry.metrics.getMetricsAggregatorForClient(...args);
}

export const parameterize = Sentry.parameterize;

// ------ "profiler" sub-object ------
export const profiler = Sentry.profiler; // If you need the entire sub-object
export function startProfiler(
  ...args: Parameters<typeof Sentry.profiler.startProfiler>
): ReturnType<typeof Sentry.profiler.startProfiler> {
  return Sentry.profiler.startProfiler(...args);
}
export function stopProfiler(
  ...args: Parameters<typeof Sentry.profiler.stopProfiler>
): ReturnType<typeof Sentry.profiler.stopProfiler> {
  return Sentry.profiler.stopProfiler(...args);
}

// ------ more top-level integrations and helpers ------
export const requestDataIntegration = Sentry.requestDataIntegration;
export const rewriteFramesIntegration = Sentry.rewriteFramesIntegration;
export const sessionTimingIntegration = Sentry.sessionTimingIntegration;
export const setContext = Sentry.setContext;
export const setCurrentClient = Sentry.setCurrentClient;
export const setExtra = Sentry.setExtra;
export const setExtras = Sentry.setExtras;
export const setHttpStatus = Sentry.setHttpStatus;
export const setMeasurement = Sentry.setMeasurement;
export const setTag = Sentry.setTag;
export const setTags = Sentry.setTags;
export const setUser = Sentry.setUser;
export const spanToBaggageHeader = Sentry.spanToBaggageHeader;
export const spanToJSON = Sentry.spanToJSON;
export const spanToTraceHeader = Sentry.spanToTraceHeader;
export const startInactiveSpan = Sentry.startInactiveSpan;
export const startNewTrace = Sentry.startNewTrace;
export const startSession = Sentry.startSession;
export const startSpan = Sentry.startSpan;
export const startSpanManual = Sentry.startSpanManual;
export const suppressTracing = Sentry.suppressTracing;
export const trpcMiddleware = Sentry.trpcMiddleware;
// export const updateSpanName = Sentry.updateSpanName;
export const withActiveSpan = Sentry.withActiveSpan;
export const withIsolationScope = Sentry.withIsolationScope;
export const withMonitor = Sentry.withMonitor;
export const withScope = Sentry.withScope;
export const zodErrorsIntegration = Sentry.zodErrorsIntegration;
// export const addOpenTelemetryInstrumentation =
//   Sentry.addOpenTelemetryInstrumentation;
export const continueTrace = Sentry.continueTrace;
export const setNodeAsyncContextStrategy = Sentry.setNodeAsyncContextStrategy;
