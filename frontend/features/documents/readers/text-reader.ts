import { splitIntoParts } from "../lib/split-text";
import type { DocumentReader, DraftBlock } from "../types";

const MARKDOWN_HEADING = /^#{1,6}\s+/;

export const readText: DocumentReader = async (file) => ({
  unit: "Part",
  pages: splitIntoParts(buildTextBlocks(await file.text())),
});

export function buildTextBlocks(text: string): DraftBlock[] {
  return text
    .split(/\r?\n\s*\r?\n|\r?\n(?=#{1,6}\s)|(?<=^#{1,6}\s.*)\r?\n/m)
    .map((chunk) => chunk.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .map((chunk) => ({
      kind: MARKDOWN_HEADING.test(chunk) ? "heading" : "paragraph",
      text: chunk.replace(MARKDOWN_HEADING, ""),
    }));
}
