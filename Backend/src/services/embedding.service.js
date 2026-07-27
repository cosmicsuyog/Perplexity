import { getEmbeddingsModel } from "../config/gemini.js";

export async function generateEmbedding(text) {
  const embeddingsModel = getEmbeddingsModel();
  const embedding = await embeddingsModel.embedQuery(text);

  if (!embedding?.length) {
    const error = new Error(
      "Failed to generate embedding: the embedding provider returned an empty result. This usually indicates an API error, rate limit, or quota issue.",
    );
    error.statusCode = 502;
    throw error;
  }

  return embedding;
}

export async function generateEmbeddings(texts) {
  const embeddingsModel = getEmbeddingsModel();
  const embeddings = await embeddingsModel.embedDocuments(texts);

  const emptyIndex = embeddings.findIndex((embedding) => !embedding?.length);
  if (emptyIndex !== -1) {
    const error = new Error(
      `Failed to generate embeddings: the embedding provider returned an empty result for chunk ${emptyIndex + 1}/${embeddings.length}. This usually indicates an API error, rate limit, or quota issue with the embedding provider.`,
    );
    error.statusCode = 502;
    throw error;
  }

  return embeddings;
}
