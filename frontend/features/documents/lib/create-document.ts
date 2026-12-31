import type { Block, DocumentContent, DraftBlock, LibraryDocument } from "../types";
import { ReadingError } from "./reading-error";
import { splitLongBlock } from "./split-text";

export const GENERAL_QUESTIONS = [
  "What is this document about?",
  "What are the most important points?",
  "Which dates or deadlines are mentioned?",
  "What do I need to do?",
];

export function createDocument(
  name: string,
  content: DocumentContent,
  starterQuestions = GENERAL_QUESTIONS,
): LibraryDocument {
  if (content.pages.every((blocks) => blocks.length === 0)) {
    throw new ReadingError(
      "No text was found. This may be a scan or a photo, which can't be read yet.",
    );
  }
  const id = crypto.randomUUID();
  let section = "";
  const pages = content.pages.map((drafts, pageIndex) => ({
    number: pageIndex + 1,
    blocks: drafts.flatMap(splitLongBlock).map((draft, blockIndex) => {
      if (draft.kind === "heading") section = draft.text;
      return toBlock(draft, `${id}:${pageIndex}:${blockIndex}`, section);
    }),
  }));
  return { id, name, unit: content.unit, pages, starterQuestions };
}

function toBlock(draft: DraftBlock, id: string, section: string): Block {
  return { ...draft, id, section: draft.kind === "heading" ? "" : section };
}
