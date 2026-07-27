import { Pinecone } from "@pinecone-database/pinecone";

let pineconeClient;

export function getPineconeClient() {
  if (!pineconeClient) {
    if (!process.env.PINECONE_API_KEY) {
      throw new Error("PINECONE_API_KEY must be defined");
    }

    pineconeClient = new Pinecone({
      apiKey: process.env.PINECONE_API_KEY,
    });
  }

  return pineconeClient;
}

export function getPineconeIndexName() {
  return process.env.PINECONE_INDEX || "perplexity-rag";
}

export function getPineconeDimension() {
  return Number(process.env.PINECONE_DIMENSION || 3072);
}

export default getPineconeClient;
