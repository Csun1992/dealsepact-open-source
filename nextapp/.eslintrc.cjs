/** @type {import("eslint").Linter.Config} */
const config = {
  parser: "@typescript-eslint/parser",
  parserOptions: {
    project: true,
  },
  plugins: ["@typescript-eslint"],
  extends: [
    "next/core-web-vitals",
    "plugin:@typescript-eslint/recommended-type-checked",
    "plugin:@typescript-eslint/stylistic-type-checked",
  ],
  rules: {
    "@typescript-eslint/array-type": "off",
    "@typescript-eslint/consistent-type-definitions": "off",
    "@typescript-eslint/consistent-type-imports": [
      "warn",
      {
        prefer: "type-imports",
        fixStyle: "inline-type-imports",
      },
    ],
    "@typescript-eslint/no-unused-vars": [
      "warn",
      {
        argsIgnorePattern: "^_",
      },
    ],
    "@typescript-eslint/require-await": "off",
    "@typescript-eslint/no-misused-promises": [
      "error",
      {
        checksVoidReturn: {
          arguments: false,
          attributes: false,
          properties: false,
        },
      },
    ],
    "@typescript-eslint/ban-ts-comment": "off",
    "@typescript-eslint/no-unsafe-assignment": "off",
    "no-warning-comments": [
      "error",
      { terms: ["@nocommit"], location: "anywhere" },
    ],
    "no-restricted-imports": [
      "error",
      {
        paths: [
          {
            name: "@sentry/node",
            message:
              "Please import from '~/lib/utils/compatible-sentry/sentry' instead of '@sentry/node'.",
          },
          {
            name: "@sentry/nextjs",
            message:
              "Please import from '~/lib/utils/compatible-sentry/sentry' instead of '@sentry/nextjs'.",
          },
        ],
      },
    ],
  },
};
module.exports = config;
