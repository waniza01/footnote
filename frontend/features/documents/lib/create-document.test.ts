import { describe, expect, it } from "vitest";
import { buildTextBlocks } from "../readers/text-reader";
import type { DraftBlock } from "../types";
import { createDocument } from "./create-document";
import { collectPassages, findPassage } from "./passages";
import { splitIntoParts, splitLongBlock } from "./split-text";

const paragraph = (text: string): DraftBlock => ({ kind: "paragraph", text });
const heading = (text: string): DraftBlock => ({ kind: "heading", text });

describe("createDocument", () => {
  const handbook = createDocument("Handbook.pdf", {
    unit: "Page",
    pages: [[heading("Joining"), paragraph("It costs $30.")], [paragraph("Students pay $15.")]],
  });

  it("carries the last heading on to the next page", () => {
    expect(handbook.pages[1].blocks[0].section).toBe("Joining");
  });

  it("finds the page a passage came from", () => {
    const passage = collectPassages([handbook])[2];
    expect(passage).toMatchObject({ text: "Students pay $15.", location: "Page 2" });
    expect(findPassage([handbook], passage.id)).toEqual({ document: handbook, pageIndex: 1 });
    expect(findPassage([], passage.id)).toBeNull();
  });

  it("names the file when there is more than one", () => {
    const notes = createDocument("Notes.txt", { unit: "Part", pages: [[paragraph("Hello")]] });
    expect(collectPassages([handbook, notes]).at(-1)?.location).toBe("Notes.txt, Part 1");
  });

  it("explains when a document has no text", () => {
    expect(() => createDocument("Scan.pdf", { unit: "Page", pages: [[], []] })).toThrow(/scan/);
  });
});

describe("splitting long text", () => {
  it("cuts between sentences without losing words", () => {
    const text = "This sentence is here again. ".repeat(200).trim();
    const pieces = splitLongBlock(paragraph(text));
    expect(pieces.every((piece) => piece.text.length <= 1500)).toBe(true);
    expect(pieces.map((piece) => piece.text).join(" ")).toBe(text);
  });

  it("cuts text that has no sentences", () => {
    const pieces = splitLongBlock(paragraph("a".repeat(4000)));
    expect(pieces.map((piece) => piece.text.length)).toEqual([1500, 1500, 1000]);
  });

  it("groups blocks into readable parts", () => {
    const parts = splitIntoParts(Array.from({ length: 10 }, () => paragraph("b".repeat(600))));
    expect(parts.map((part) => part.length)).toEqual([3, 3, 3, 1]);
  });
});

describe("buildTextBlocks", () => {
  it("separates paragraphs and markdown headings", () => {
    expect(buildTextBlocks("# Joining\nIt costs\n$30.\n\nBring ID.\r\n\r\n## Leaving\nEmail us.")).toEqual([
      heading("Joining"),
      paragraph("It costs $30."),
      paragraph("Bring ID."),
      heading("Leaving"),
      paragraph("Email us."),
    ]);
  });
});
