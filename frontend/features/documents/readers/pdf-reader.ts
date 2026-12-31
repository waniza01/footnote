import { GlobalWorkerOptions, getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { buildPdfBlocks } from "../lib/pdf-layout";
import { ReadingError } from "../lib/reading-error";
import type { DocumentReader, DraftBlock } from "../types";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const MOST_PAGES = 500;

export const readPdf: DocumentReader = async (file, onProgress) => {
  const task = getDocument({ data: await file.arrayBuffer() });
  try {
    const pdf = await task.promise;
    if (pdf.numPages > MOST_PAGES) {
      throw new ReadingError(`This PDF has ${pdf.numPages} pages. The limit is ${MOST_PAGES}.`);
    }
    const pages: DraftBlock[][] = [];
    for (let number = 1; number <= pdf.numPages; number++) {
      const page = await pdf.getPage(number);
      const { items } = await page.getTextContent();
      pages.push(buildPdfBlocks(items.filter((item) => "str" in item)));
      onProgress({ current: number, total: pdf.numPages });
    }
    return { unit: "Page", pages };
  } catch (error) {
    if (error instanceof Error && error.name === "PasswordException") {
      throw new ReadingError("This PDF has a password. Remove the password and try again.");
    }
    throw error;
  } finally {
    await task.destroy();
  }
};
