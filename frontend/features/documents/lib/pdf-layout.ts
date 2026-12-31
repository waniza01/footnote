import type { DraftBlock } from "../types";

export type PdfTextItem = { str: string; transform: number[]; width: number; height: number };

type Line = { text: string; left: number; right: number; baseline: number; size: number };

const HEADING_SCALE = 1.15;
const LONGEST_HEADING = 120;
const PARAGRAPH_GAP_SCALE = 1.3;
const SIZE_TOLERANCE = 0.12;
const PAGE_NUMBER = /^(page\s+)?\d{1,4}(\s*(of|\/)\s*\d{1,4})?$/i;
const LIST_MARKER = /^([•▪◦‣●–-]|\d{1,2}[.)]|[a-z][.)])\s/i;

export function buildPdfBlocks(items: PdfTextItem[]): DraftBlock[] {
  const lines = withoutPageNumber(groupIntoLines(items));
  if (lines.length === 0) return [];
  const bodySize = mostCommonSize(lines);
  return groupIntoParagraphs(lines).map((paragraph) => {
    const text = joinLines(paragraph);
    const isLarge = paragraph[0].size >= bodySize * HEADING_SCALE;
    return { kind: isLarge && text.length <= LONGEST_HEADING ? "heading" : "paragraph", text };
  });
}

function groupIntoLines(items: PdfTextItem[]): Line[] {
  const lines: Line[] = [];
  for (const item of items) {
    if (!item.str.trim()) continue;
    const next = toLine(item);
    const line = lines.at(-1);
    if (line && isSameLine(line, next)) {
      const gap = next.left - line.right;
      line.text += (gap > line.size * 0.15 ? " " : "") + next.text;
      line.right = Math.max(line.right, next.right);
      line.size = Math.max(line.size, next.size);
    } else {
      lines.push(next);
    }
  }
  return lines.map((line) => ({ ...line, text: line.text.replace(/\s+/g, " ").trim() }));
}

function toLine({ str, transform, width, height }: PdfTextItem): Line {
  const [, , skew, scale, left, baseline] = transform;
  return { text: str, left, right: left + width, baseline, size: height || Math.hypot(skew, scale) };
}

function isSameLine(line: Line, next: Line): boolean {
  const isLevel = Math.abs(line.baseline - next.baseline) < line.size * 0.5;
  return isLevel && next.left > line.left - line.size;
}

function withoutPageNumber(lines: Line[]): Line[] {
  return lines.filter(({ text }, index) => {
    const isAtEdge = index === 0 || index === lines.length - 1;
    return !(isAtEdge && PAGE_NUMBER.test(text));
  });
}

function mostCommonSize(lines: Line[]): number {
  const lengthBySize = new Map<number, number>();
  for (const { size, text } of lines) {
    const rounded = Math.round(size * 2) / 2;
    lengthBySize.set(rounded, (lengthBySize.get(rounded) ?? 0) + text.length);
  }
  return [...lengthBySize].sort((a, b) => b[1] - a[1])[0][0];
}

function groupIntoParagraphs(lines: Line[]): Line[][] {
  const typicalGap = findTypicalGap(lines);
  const paragraphs: Line[][] = [];
  lines.forEach((line, index) => {
    const previous = lines[index - 1];
    if (!previous || startsParagraph(previous, line, typicalGap)) paragraphs.push([]);
    paragraphs[paragraphs.length - 1].push(line);
  });
  return paragraphs;
}

function findTypicalGap(lines: Line[]): number {
  const gaps = lines
    .slice(1)
    .map((line, index) => (lines[index].baseline - line.baseline) / line.size)
    .filter((gap) => gap > 0)
    .sort((a, b) => a - b);
  return gaps[Math.floor(gaps.length * 0.3)] ?? 1.2;
}

function startsParagraph(previous: Line, line: Line, typicalGap: number): boolean {
  const gap = (previous.baseline - line.baseline) / line.size;
  const hasNewSize = Math.abs(previous.size - line.size) > previous.size * SIZE_TOLERANCE;
  const movedToNewColumn = gap < 0;
  return (
    hasNewSize ||
    movedToNewColumn ||
    gap > typicalGap * PARAGRAPH_GAP_SCALE ||
    LIST_MARKER.test(line.text)
  );
}

function joinLines(lines: Line[]): string {
  return lines.reduce((text, line) => {
    const isBrokenWord = /\p{L}-$/u.test(text) && /^\p{Ll}/u.test(line.text);
    return isBrokenWord ? text.slice(0, -1) + line.text : `${text} ${line.text}`.trim();
  }, "");
}
