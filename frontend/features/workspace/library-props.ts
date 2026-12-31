import type { ReadingStatus } from "@/features/documents/hooks/use-documents";
import type { LibraryDocument } from "@/features/documents/types";

export type LibraryProps = {
  documents: LibraryDocument[];
  selectedId: string;
  reading: ReadingStatus | null;
  error: string | null;
  onSelect: (documentId: string) => void;
  onAddFiles: (files: File[]) => void;
};
