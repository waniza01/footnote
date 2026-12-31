import { useCallback, useState } from "react";
import type { Answer, Source } from "@/features/chat/types";
import { findPassage } from "@/features/documents/lib/passages";
import type { LibraryDocument } from "@/features/documents/types";

export type View = {
  documentId: string | null;
  pageIndex: number;
  activeSource: Source | null;
  relatedSources: Source[];
};

const START: View = { documentId: null, pageIndex: 0, activeSource: null, relatedSources: [] };

export function useViewer(documents: LibraryDocument[]) {
  const [view, setView] = useState(START);
  const [isOpen, setIsOpen] = useState(false);
  const document = documents.find(({ id }) => id === view.documentId) ?? documents.at(-1);

  const showSource = useCallback(
    (source: Source, relatedSources: Source[] = []) => {
      const place = findPassage(documents, source.passageId);
      if (!place) return;
      setView({
        documentId: place.document.id,
        pageIndex: place.pageIndex,
        activeSource: source,
        relatedSources,
      });
    },
    [documents],
  );

  const openSource = useCallback(
    (source: Source, relatedSources?: Source[]) => {
      showSource(source, relatedSources);
      setIsOpen(true);
    },
    [showSource],
  );

  const showAnswer = useCallback(
    ({ sources }: Answer) => {
      if (sources.length > 0) showSource(sources[0], sources);
      else setView((current) => ({ ...current, activeSource: null, relatedSources: [] }));
    },
    [showSource],
  );

  const selectDocument = useCallback((documentId: string) => setView({ ...START, documentId }), []);

  const goToPage = useCallback(
    (pageIndex: number) => setView((current) => ({ ...current, pageIndex })),
    [],
  );

  const showNewest = useCallback(() => setView(START), []);

  const reset = useCallback(() => {
    showNewest();
    setIsOpen(false);
  }, [showNewest]);

  return {
    view,
    document,
    isOpen,
    showAnswer,
    openSource,
    selectDocument,
    goToPage,
    showNewest,
    reset,
    open: () => setIsOpen(true),
    close: () => setIsOpen(false),
  };
}

export type Viewer = ReturnType<typeof useViewer>;
