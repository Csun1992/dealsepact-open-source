// eslint-disable-next-line @typescript-eslint/no-var-requires
import { resolve } from "path";
const setupFile = resolve(__dirname, "./jest-setup.js");
const cssMockFile = resolve(__dirname, "./__mocks__/cssMock.js");

export const preset = "ts-jest";
export const testEnvironment = "node";
export const setupFilesAfterEnv = [setupFile];
export const transform = {
  "^.+\\.ts$": "ts-jest",
  "^.+\\.js$": "jest-esm-transformer",
  "^.+\\.css$": cssMockFile,
};
export const transformIgnorePatterns = ["<rootDir>/node_modules/"];
export const snapshotSerializers = ["jest-serializer-html"];
export const testMatch = ["**/__test__/**/*.spec.ts"];
export const moduleFileExtensions = ["ts", "js", "json"];
