import { createRequire } from "module";
import { pathToFileURL } from "url";
import { createWorker } from "tesseract.js";

const require = createRequire(import.meta.url);

const MAX_OCR_PAGES = 30;
const RENDER_SCALE = 2.0;

let pdfjsLibPromise;

async function loadPdfjs() {
  if (!pdfjsLibPromise) {
    pdfjsLibPromise = import("pdfjs-dist/legacy/build/pdf.mjs").then((lib) => {
      lib.GlobalWorkerOptions.workerSrc = pathToFileURL(
        require.resolve("pdfjs-dist/legacy/build/pdf.worker.min.mjs"),
      ).href;
      return lib;
    });
  }

  return pdfjsLibPromise;
}

/**
 * Renders each page of a PDF to an image and runs OCR on it.
 * Used as a fallback when a PDF has no extractable text layer
 * (e.g. scanned documents/images).
 *
 * @param {Buffer} fileBuffer - Raw PDF file contents.
 * @returns {Promise<{ text: string, pagesProcessed: number, totalPages: number }>}
 */
export async function extractTextWithOcr(fileBuffer) {
  const pdfjsLib = await loadPdfjs();
  const { createCanvas } = require("@napi-rs/canvas");

  const loadingTask = pdfjsLib.getDocument({
    data: new Uint8Array(fileBuffer),
  });
  const pdfDocument = await loadingTask.promise;

  const totalPages = pdfDocument.numPages;
  const pagesToProcess = Math.min(totalPages, MAX_OCR_PAGES);

  const worker = await createWorker("eng");

  try {
    const pageTexts = [];

    for (let pageNumber = 1; pageNumber <= pagesToProcess; pageNumber++) {
      const page = await pdfDocument.getPage(pageNumber);
      const viewport = page.getViewport({ scale: RENDER_SCALE });
      const canvas = createCanvas(viewport.width, viewport.height);
      const context = canvas.getContext("2d");

      await page.render({ canvasContext: context, viewport }).promise;

      const imageBuffer = canvas.toBuffer("image/png");
      const {
        data: { text },
      } = await worker.recognize(imageBuffer);

      pageTexts.push(text?.trim() || "");
      page.cleanup();
    }

    return {
      text: pageTexts.join("\n\n").trim(),
      pagesProcessed: pagesToProcess,
      totalPages,
    };
  } finally {
    await worker.terminate();
    await loadingTask.destroy();
  }
}
