export type Highlight = { start: number; end: number; isActive: boolean };

export type Segment = { text: string; highlight: "active" | "related" | null };

export function splitHighlights(text: string, highlights: Highlight[]): Segment[] {
  const edges = [0, text.length, ...highlights.flatMap(({ start, end }) => [start, end])];
  const positions = [...new Set(edges)].sort((a, b) => a - b);
  return positions.slice(1).map((end, index) => {
    const start = positions[index];
    const covering = highlights.filter((range) => range.start <= start && range.end >= end);
    return { text: text.slice(start, end), highlight: describeHighlight(covering) };
  });
}

function describeHighlight(covering: Highlight[]): Segment["highlight"] {
  if (covering.length === 0) return null;
  return covering.some(({ isActive }) => isActive) ? "active" : "related";
}
