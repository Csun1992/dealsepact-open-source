import yargs from "yargs";

export function coerceNumberArray(arr: unknown): number[] {
  if (!Array.isArray(arr)) {
    throw new Error("Expected an array");
  }
  return arr
    .filter((v) => v !== "")
    .map((value) => {
      const num = Number(value);
      if (isNaN(num)) {
        throw new Error(`Invalid number: ${value}`);
      }
      return num;
    });
}

export function scriptYargs() {
  return yargs(process.argv.slice(3)).fail((msg, err) => {
    if (err) throw err;
    console.error("\nError:", msg);
    console.error(
      `\nProper syntax: npm run script ${process.argv[2]} -- <ARGUMENTS>`,
    );
    process.exit(1);
  });
}
