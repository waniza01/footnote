import { ReadingError } from "../lib/reading-error";
import type { DocumentReader } from "../types";

const LARGEST_FILE_IN_MEGABYTES = 20;

const READERS: Record<string, () => Promise<DocumentReader>> = {
  pdf: async () => (await import("./pdf-reader")).readPdf,
  docx: async () => (await import("./word-reader")).readWord,
  txt: async () => (await import("./text-reader")).readText,
  md: async () => (await import("./text-reader")).readText,
};

export const ACCEPTED_FILES = Object.keys(READERS)
  .map((extension) => `.${extension}`)
  .join(",");

export const readFile: DocumentReader = async (file, onProgress) => {
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const loadReader = READERS[extension];
  if (!loadReader) {
    throw new ReadingError("Please choose a PDF, a Word file (.docx) or a text file.");
  }
  if (file.size > LARGEST_FILE_IN_MEGABYTES * 1024 * 1024) {
    throw new ReadingError(`This file is larger than ${LARGEST_FILE_IN_MEGABYTES} MB.`);
  }
  const read = await loadReader();
  return read(file, onProgress);
};
