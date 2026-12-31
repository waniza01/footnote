import mammoth from "mammoth";
import { splitIntoParts } from "../lib/split-text";
import type { DocumentReader, DraftBlock } from "../types";

const BLOCK_ELEMENTS = "h1, h2, h3, h4, h5, h6, p, li, tr";
const TEXT_CONTAINERS = "li, tr";

export const readWord: DocumentReader = async (file) => {
  const { value } = await mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
  return { unit: "Part", pages: splitIntoParts(buildHtmlBlocks(value)) };
};

function buildHtmlBlocks(html: string): DraftBlock[] {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  return [...body.querySelectorAll(BLOCK_ELEMENTS)]
    .filter((element) => !element.parentElement?.closest(TEXT_CONTAINERS))
    .map(toBlock)
    .filter(({ text }) => text);
}

function toBlock(element: Element): DraftBlock {
  const parts = element.matches("tr") ? [...element.children] : [element];
  const text = parts.map((part) => part.textContent?.replace(/\s+/g, " ").trim()).join(" | ");
  return { kind: element.matches("h1, h2, h3, h4, h5, h6") ? "heading" : "paragraph", text };
}
