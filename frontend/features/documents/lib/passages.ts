import type { LibraryDocument } from "../types";

export type Passage = { id: string; text: string; section: string; location: string };

export type PassagePlace = { document: LibraryDocument; pageIndex: number };

export function collectPassages(documents: LibraryDocument[]): Passage[] {
  return documents.flatMap((document) =>
    document.pages.flatMap((page) =>
      page.blocks.map(({ id, text, section }) => ({
        id,
        text,
        section: section.slice(0, 300),
        location: describePlace(document, page.number, documents.length > 1).slice(0, 300),
      })),
    ),
  );
}

export function findPassage(documents: LibraryDocument[], passageId: string): PassagePlace | null {
  const [documentId, pageIndex] = passageId.split(":");
  const document = documents.find(({ id }) => id === documentId);
  return document ? { document, pageIndex: Number(pageIndex) } : null;
}

export function countPages(documents: LibraryDocument[]): number {
  return documents.reduce((total, { pages }) => total + pages.length, 0);
}

export function describeLength({ pages, unit }: LibraryDocument): string {
  return `${pages.length} ${unit.toLowerCase()}${pages.length === 1 ? "" : "s"}`;
}

function describePlace(document: LibraryDocument, number: number, withName: boolean): string {
  const place = `${document.unit} ${number}`;
  return withName ? `${document.name}, ${place}` : place;
}
