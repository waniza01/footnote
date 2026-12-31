export type DraftBlock = { kind: "heading" | "paragraph"; text: string };

export type Block = DraftBlock & { id: string; section: string };

export type DocumentPage = { number: number; blocks: Block[] };

export type PageUnit = "Page" | "Part";

export type LibraryDocument = {
  id: string;
  name: string;
  unit: PageUnit;
  pages: DocumentPage[];
  starterQuestions: string[];
};

export type DocumentContent = { unit: PageUnit; pages: DraftBlock[][] };

export type ReadingProgress = { current: number; total: number };

export type DocumentReader = (
  file: File,
  onProgress: (progress: ReadingProgress) => void,
) => Promise<DocumentContent>;
