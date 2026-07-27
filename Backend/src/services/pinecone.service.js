import {
  getPineconeClient,
  getPineconeDimension,
  getPineconeIndexName,
} from "../config/pinecone.js";

export async function ensurePineconeIndex() {
  const client = getPineconeClient();
  const indexName = getPineconeIndexName();

  const existingIndexes = await client.listIndexes();
  const indexNames = existingIndexes.indexes?.map((item) => item.name) || [];

  if (!indexNames.includes(indexName)) {
    await client.createIndex({
      name: indexName,
      dimension: getPineconeDimension(),
      metric: "cosine",
      spec: { serverless: { cloud: "aws", region: "us-east-1" } },
    });
  }

  return client;
}

export async function upsertDocumentChunks({
  documentId,
  chunks,
  metadata,
  namespace,
}) {
  const client = await ensurePineconeIndex();
  const index = client.index(getPineconeIndexName());

  const vectors = chunks.map((chunk, indexPosition) => ({
    id: `${documentId}_chunk_${indexPosition}`,
    values: metadata[indexPosition].embedding,
    metadata: {
      documentId,
      chunkId: `${documentId}_chunk_${indexPosition}`,
      text: chunk,
      filename: metadata[indexPosition].filename,
      page: metadata[indexPosition].page,
      createdAt: new Date().toISOString(),
    },
  }));

  await index.namespace(namespace).upsert(vectors);
  return vectors.length;
}

export async function queryRelevantChunks({
  namespace,
  queryEmbedding,
  documentId,
  topK = 5,
}) {
  const client = await ensurePineconeIndex();
  const index = client.index(getPineconeIndexName());

  const response = await index.namespace(namespace).query({
    vector: queryEmbedding,
    topK,
    includeMetadata: true,
    filter: { documentId: { $eq: documentId } },
  });

  return response.matches || [];
}

export async function deleteDocumentVectors({ namespace, documentId }) {
  const client = await ensurePineconeIndex();
  const index = client.index(getPineconeIndexName());

  const matches = await index.namespace(namespace).query({
    vector: Array(getPineconeDimension()).fill(0),
    topK: 1000,
    includeMetadata: true,
    filter: { documentId: { $eq: documentId } },
  });

  const ids = (matches.matches || []).map((match) => match.id);
  if (ids.length) {
    await index.namespace(namespace).deleteMany(ids);
  }

  return ids.length;
}
