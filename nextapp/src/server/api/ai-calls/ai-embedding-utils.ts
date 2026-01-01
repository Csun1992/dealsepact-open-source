import { zip } from "~/lib/utils/array-util";
import { getOpenAIClient } from "./ai-call-utils";

// type OpenAIEmbeddingModel =
//   | "text-embedding-3-small"
//   | "text-embedding-3-large"
//   | "text-embedding-ada-002";
const EMBEDDING_MODEL = "text-embedding-3-large";
export async function getTextEmbeddings(texts: string[]): Promise<number[][]> {
  // console.log(
  //   "getTextEmbeddings for",
  //   texts.length,
  //   "embeddings. Lengths are",
  //   texts.map((t) => t.length),
  // );
  const BATCH_SIZE = 200; // Maximum batch size
  const embeddings: number[][] = [];

  try {
    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
      // Slice the input into batches
      const batch = texts.slice(i, i + BATCH_SIZE);

      const response = await getOpenAIClient().embeddings.create({
        model: EMBEDDING_MODEL,
        input: batch,
      });

      embeddings.push(...response.data.map((item) => item.embedding));
    }
  } catch (error) {
    console.error("Error fetching embeddings:", error);
    throw new Error("Failed to fetch embeddings from OpenAI.");
  }

  return embeddings;
}

export async function getTextEmbedding(text: string): Promise<number[]> {
  const embeddingArray = await getTextEmbeddings([text]);
  const embedding = embeddingArray[0];
  if (embedding == null) {
    throw new Error("Failed to fetch text embedding");
  }
  return embedding;
}

export async function getTextEmbeddingsMap(
  texts: string[],
): Promise<Map<string, number[]>> {
  const embeddings = await getTextEmbeddings(texts);
  return new Map(zip(texts, embeddings));
}

export function cosineDistance(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) {
    throw new Error("Vectors must have the same length.");
  }

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i]! * vecB[i]!;
    normA += vecA[i]! * vecA[i]!;
    normB += vecB[i]! * vecB[i]!;
  }

  const magnitudeA = Math.sqrt(normA);
  const magnitudeB = Math.sqrt(normB);

  if (magnitudeA === 0 || magnitudeB === 0) {
    // Handle edge case when one of the vectors is all zeros
    return 1; // Because the cosine similarity would be 0
  }

  const cosineSimilarity = dotProduct / (magnitudeA * magnitudeB);
  return 1 - cosineSimilarity;
}
