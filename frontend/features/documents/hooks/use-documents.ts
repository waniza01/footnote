import { useCallback, useRef, useState } from "react";
import { createDocument } from "../lib/create-document";
import { collectPassages } from "../lib/passages";
import { describeReadingError, ReadingError } from "../lib/reading-error";
import { downloadSample, SAMPLE_QUESTIONS } from "../lib/sample";
import { readFile } from "../readers";
import type { LibraryDocument, ReadingProgress } from "../types";

const LARGEST_REQUEST_IN_BYTES = 4_000_000;

export type ReadingStatus = { fileName: string; progress: ReadingProgress | null };

export function useDocuments() {
  const [documents, setDocuments] = useState<LibraryDocument[]>([]);
  const [reading, setReading] = useState<ReadingStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const library = useRef<LibraryDocument[]>([]);
  const session = useRef(0);

  const readAll = useCallback(
    async (getFiles: () => Promise<File[]>, starterQuestions?: string[]) => {
      const startedIn = session.current;
      const isCurrent = () => startedIn === session.current;
      setError(null);
      try {
        for (const file of await getFiles()) {
          setReading({ fileName: file.name, progress: null });
          const content = await readFile(file, (progress) => {
            if (isCurrent()) setReading({ fileName: file.name, progress });
          });
          const document = createDocument(file.name, content, starterQuestions);
          if (!isCurrent()) return;
          library.current = addWithinLimit(library.current, document);
          setDocuments(library.current);
        }
      } catch (problem) {
        if (isCurrent()) setError(describeReadingError(problem));
      } finally {
        if (isCurrent()) setReading(null);
      }
    },
    [],
  );

  const addFiles = useCallback((files: File[]) => readAll(async () => files), [readAll]);

  const openSample = useCallback(
    () => readAll(async () => [await downloadSample()], SAMPLE_QUESTIONS),
    [readAll],
  );

  const removeAll = useCallback(() => {
    session.current += 1;
    library.current = [];
    setDocuments([]);
    setReading(null);
    setError(null);
  }, []);

  return { documents, reading, error, addFiles, openSample, removeAll };
}

function addWithinLimit(current: LibraryDocument[], added: LibraryDocument): LibraryDocument[] {
  const documents = [...current, added];
  const size = new Blob([JSON.stringify(collectPassages(documents))]).size;
  if (size > LARGEST_REQUEST_IN_BYTES) {
    throw new ReadingError("That's more text than one chat can hold. Try fewer or shorter files.");
  }
  return documents;
}
