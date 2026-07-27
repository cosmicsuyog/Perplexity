import {
  ChatGoogleGenerativeAI,
  GoogleGenerativeAIEmbeddings,
} from "@langchain/google-genai";

let chatModel;
let embeddingModel;

export function getChatModel() {
  if (chatModel) return chatModel;

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY or GOOGLE_API_KEY is not defined");
  }

  chatModel = new ChatGoogleGenerativeAI({
    apiKey,
    model: process.env.GEMINI_MODEL || "gemini-flash-latest",
    temperature: 0,
  });

  return chatModel;
}

export function getEmbeddingsModel() {
  if (embeddingModel) return embeddingModel;

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY or GOOGLE_API_KEY is not defined");
  }

  embeddingModel = new GoogleGenerativeAIEmbeddings({
    apiKey,
    model: process.env.GEMINI_EMBEDDING_MODEL || "models/gemini-embedding-001",
  });

  return embeddingModel;
}

export default getChatModel;
