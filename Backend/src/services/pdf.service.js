import fs from "fs/promises";
import path from "path";
import pdf from "pdf-parse/lib/pdf-parse.js";
import { splitText } from "../utils/splitter.js";
import { generateEmbeddings } from "./embedding.service.js";
import { upsertDocumentChunks } from "./pinecone.service.js";
import Document from "../models/Document.js";
import { answerQuestion } from "./llm.service.js";
import { extractTextWithOcr } from "./ocr.service.js";

export async function processPdfUpload({ file, createdBy }) {
  if (!file) {
    const error = new Error("No file uploaded");
    error.statusCode = 400;
    throw error;
  }

  const fileBuffer = await fs.readFile(file.path);

  let parsedPdf;
  try {
    parsedPdf = await pdf(fileBuffer);
  } catch (parseError) {
    await fs.unlink(file.path).catch(() => {});

    if (parseError.name === "PasswordException") {
      const error = new Error(
        "This PDF is password-protected. Please remove the password and try uploading again.",
      );
      error.statusCode = 400;
      throw error;
    }

    const error = new Error(
      "Failed to read the uploaded PDF. The file may be corrupted or not a valid PDF.",
    );
    error.statusCode = 400;
    throw error;
  }

  let extractedText = parsedPdf.text?.trim();
  let usedOcr = false;

  if (!extractedText) {
    try {
      const ocrResult = await extractTextWithOcr(fileBuffer);
      extractedText = ocrResult.text;
      usedOcr = true;
    } catch (ocrError) {
      await fs.unlink(file.path).catch(() => {});
      const error = new Error(
        "This PDF has no text layer and OCR was unable to process it. The file may be corrupted or unreadable.",
      );
      error.statusCode = 400;
      throw error;
    }

    if (!extractedText) {
      await fs.unlink(file.path).catch(() => {});
      const error = new Error(
        "No text could be extracted from this PDF, even after attempting OCR. The scanned pages may be blank, too low quality, or unsupported.",
      );
      error.statusCode = 400;
      throw error;
    }
  }

  const chunks = await splitText(extractedText);
  const chunkEmbeddings = await generateEmbeddings(chunks);

  const document = await Document.create({
    title: path.basename(file.originalname, path.extname(file.originalname)),
    filename: file.originalname,
    originalName: file.originalname,
    pages: parsedPdf.numpages || 0,
    totalChunks: 0,
    namespace: "",
    createdBy,
    filePath: file.path,
    usedOcr,
  });

  const documentId = document._id.toString();
  const namespace = `${createdBy.toString()}-${documentId}`;
  document.namespace = namespace;

  const metadata = chunks.map((chunk, index) => ({
    embedding: chunkEmbeddings[index],
    filename: file.originalname,
    page: Math.floor(index / 3) + 1,
    text: chunk,
  }));

  const vectorCount = await upsertDocumentChunks({
    documentId,
    chunks,
    metadata,
    namespace,
  });

  document.totalChunks = vectorCount;
  const summary = await generateSummary(extractedText);
  document.summary = summary;
  await document.save();

  await fs.unlink(file.path).catch(() => {});

  return {
    success: true,
    documentId: document._id,
    totalChunks: vectorCount,
    pages: document.pages,
    title: document.title,
    summary,
    usedOcr,
  };
}

async function generateSummary(text) {
  return answerQuestion({
    context: text.slice(0, 4000),
    question: "Summarize the document in 3 bullet points. Keep it concise.",
  });
}
