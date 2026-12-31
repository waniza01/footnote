import { describe, expect, it } from "vitest";
import { buildPdfBlocks, type PdfTextItem } from "./pdf-layout";

function line(str: string, baseline: number, { size = 12, left = 50, width = 200 } = {}): PdfTextItem {
  return { str, transform: [size, 0, 0, size, left, baseline], width, height: size };
}

describe("buildPdfBlocks", () => {
  it("joins wrapped lines and separates paragraphs", () => {
    const blocks = buildPdfBlocks([
      line("You can borrow up to", 700),
      line("five tools at a time.", 684),
      line("You can renew once.", 650),
      line("Ask at the desk.", 634),
    ]);
    expect(blocks.map(({ text }) => text)).toEqual([
      "You can borrow up to five tools at a time.",
      "You can renew once. Ask at the desk.",
    ]);
  });

  it("recognises large text as a heading", () => {
    const blocks = buildPdfBlocks([
      line("Borrowing tools", 740, { size: 20 }),
      line("You can borrow up to five tools.", 700),
    ]);
    expect(blocks.map(({ kind }) => kind)).toEqual(["heading", "paragraph"]);
  });

  it("joins pieces of one line and words broken by a hyphen", () => {
    const blocks = buildPdfBlocks([
      line("Bring", 700, { width: 30 }),
      line("one photo identi-", 700, { left: 85, width: 90 }),
      line("fication card.", 684),
    ]);
    expect(blocks).toEqual([{ kind: "paragraph", text: "Bring one photo identification card." }]);
  });

  it("starts a new paragraph for list items and for a second column", () => {
    const blocks = buildPdfBlocks([
      line("Bring these:", 700),
      line("• Photo ID", 684),
      line("• Proof of address", 668),
      line("Second column", 700, { left: 320 }),
    ]);
    expect(blocks.map(({ text }) => text)).toEqual([
      "Bring these:",
      "• Photo ID",
      "• Proof of address",
      "Second column",
    ]);
  });

  it("leaves out page numbers but keeps numbers inside the page", () => {
    const blocks = buildPdfBlocks([
      line("Total", 700),
      line("42", 684),
      line("Thank you", 668),
      line("Page 3 of 6", 40),
    ]);
    expect(blocks.map(({ text }) => text).join(" ")).toBe("Total 42 Thank you");
  });

  it("returns nothing for a page without text", () => {
    expect(buildPdfBlocks([line("  ", 700)])).toEqual([]);
  });
});
