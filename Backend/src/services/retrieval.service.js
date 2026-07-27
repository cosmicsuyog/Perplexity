import { generateEmbedding } from "./embedding.service.js";
import { queryRelevantChunks } from "./pinecone.service.js";
import { answerQuestion } from "./llm.service.js";

export async function retrieveAndAnswer({ documentId, question, namespace }) {
  if (!documentId || !question?.trim()) {
    const error = new Error("documentId and question are required");
    error.statusCode = 400;
    throw error;
  }

  const embedding = await generateEmbedding(question);
  const matches = await queryRelevantChunks({
    namespace,
    queryEmbedding: embedding,
    documentId,
    topK: 5,
  });

  const context = matches
    .map((match, index) => {
      const metadata = match.metadata || {};
      return `Chunk ${index + 1} (page ${metadata.page || "unknown"}):\n${
        metadata.text || ""
      }`;
    })
    .join("\n\n");

  if (!context.trim()) {
    return {
      success: false,
      answer: "I couldn't find that information in the uploaded document.",
      matches: [],
    };
  }

  const answer = await answerQuestion({ context, question });

  return {
    success: true,
    answer,
    matches,
  };
}
