const CHUNK_SIZE = 1000;
const CHUNK_OVERLAP = 200;

function chunkText(text) {
  const normalized = text.replace(/\s+/g, " ").trim();
  const words = normalized.split(" ");
  const chunks = [];
  let start = 0;

  while (start < words.length) {
    const end = Math.min(start + CHUNK_SIZE, words.length);
    chunks.push(words.slice(start, end).join(" "));
    start = Math.max(start + CHUNK_SIZE - CHUNK_OVERLAP, start + 1);
  }

  return chunks.filter(Boolean);
}

export async function splitText(text) {
  return chunkText(text);
}

export const createTextSplitter = () => ({
  splitText: async (value) => chunkText(value),
});
