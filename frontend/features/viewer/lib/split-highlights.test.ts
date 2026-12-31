import { expect, it } from "vitest";
import { splitHighlights } from "./split-highlights";

const TEXT = "Hand tools: seven days. Power tools: three days.";

it("returns the whole text when nothing is highlighted", () => {
  expect(splitHighlights(TEXT, [])).toEqual([{ text: TEXT, highlight: null }]);
});

it("separates active and related highlights", () => {
  const segments = splitHighlights(TEXT, [
    { start: 24, end: 48, isActive: true },
    { start: 0, end: 23, isActive: false },
  ]);
  expect(segments).toEqual([
    { text: "Hand tools: seven days.", highlight: "related" },
    { text: " ", highlight: null },
    { text: "Power tools: three days.", highlight: "active" },
  ]);
});

it("keeps overlapping highlights readable", () => {
  const segments = splitHighlights(TEXT, [
    { start: 0, end: 23, isActive: false },
    { start: 12, end: 17, isActive: true },
  ]);
  expect(segments.map(({ text }) => text).join("")).toBe(TEXT);
  expect(segments[1]).toEqual({ text: "seven", highlight: "active" });
});
