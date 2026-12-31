import type { DraftBlock } from "../types";

const LONGEST_BLOCK = 1500;
const PART_LENGTH = 1800;
const SENTENCE = /[^.!?۔。]+(?:[.!?۔。]+["'”’)]*\s*|$)/g;

export function splitLongBlock(block: DraftBlock): DraftBlock[] {
  if (block.text.length <= LONGEST_BLOCK) return [block];
  const sentences = (block.text.match(SENTENCE) ?? [block.text]).flatMap(splitByLength);
  return groupByLength(sentences, LONGEST_BLOCK, (sentence) => sentence.length).map((group) => ({
    ...block,
    text: group.join("").trim(),
  }));
}

export function splitIntoParts(blocks: DraftBlock[]): DraftBlock[][] {
  return groupByLength(blocks.flatMap(splitLongBlock), PART_LENGTH, (block) => block.text.length);
}

function splitByLength(text: string): string[] {
  const pieces = Math.ceil(text.length / LONGEST_BLOCK);
  return Array.from({ length: pieces }, (_, index) =>
    text.slice(index * LONGEST_BLOCK, (index + 1) * LONGEST_BLOCK),
  );
}

function groupByLength<T>(items: T[], limit: number, lengthOf: (item: T) => number): T[][] {
  const groups: T[][] = [];
  let currentLength = Infinity;
  for (const item of items) {
    if (currentLength + lengthOf(item) > limit) {
      groups.push([]);
      currentLength = 0;
    }
    groups[groups.length - 1].push(item);
    currentLength += lengthOf(item);
  }
  return groups;
}
