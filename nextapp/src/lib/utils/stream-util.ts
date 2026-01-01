import { Readable } from "stream";

export async function iterateChunks<T>(
  streamOrReader: ReadableStream<T> | ReadableStreamDefaultReader,
  chunkHandler: (chunk: Uint8Array) => unknown,
) {
  const reader =
    streamOrReader instanceof ReadableStream
      ? streamOrReader.getReader()
      : streamOrReader;
  while (true) {
    const readResult = await reader.read();
    if (readResult.done) {
      break;
    }
    if (!(readResult.value instanceof Uint8Array)) {
      throw new Error(
        `Unexpected value when iterating stream got ${typeof readResult.value} but expected Uint8Array`,
      );
    }
    const chunkHandlerResult = chunkHandler(readResult.value);
    if (chunkHandlerResult instanceof Promise) {
      await chunkHandlerResult;
    }
  }
}

export function readableStreamToNodeStream(readableStream: ReadableStream) {
  return Readable.from(
    (async function* () {
      const reader = readableStream.getReader();
      while (true) {
        const { value, done: readerDone } = await reader.read();
        if (readerDone) break;
        yield value;
      }
    })(),
  );
}

export async function readStreamToString(
  streamOrReader: ReadableStream | ReadableStreamDefaultReader,
) {
  const chunks: string[] = [];
  const decoder = new TextDecoder();
  await iterateChunks(streamOrReader, (chunkInt8) => {
    const chunkString = decoder.decode(chunkInt8);
    chunks.push(chunkString);
  });
  return chunks.join("");
}

const StreamUtil = {
  iterateChunks,
  readableStreamToNodeStream,
  readStreamToString,
};
export default StreamUtil;
