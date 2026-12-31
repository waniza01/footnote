import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import type { LibraryDocument } from "@/features/documents/types";
import { classNames } from "@/lib/class-names";
import type { Viewer } from "../hooks/use-viewer";
import { PageControls } from "./page-controls";
import { PageSheet } from "./page-sheet";

type DocumentViewerProps = { viewer: Viewer; document: LibraryDocument; fileTabs: ReactNode };

export function DocumentViewer({ viewer, document, fileTabs }: DocumentViewerProps) {
  const { view, isOpen, close, goToPage } = viewer;
  const { pageIndex } = view;
  return (
    <section
      aria-label="Your document"
      className={classNames(
        "fixed inset-0 z-10 flex-col overflow-hidden bg-desk split:static split:flex split:w-[46%] split:shrink-0 split:rounded-3xl wide:w-125",
        isOpen ? "flex" : "hidden",
      )}
    >
      <div className="flex shrink-0 flex-wrap items-center gap-2 px-3.5 pt-3">
        <Button variant="primary" onClick={close} className="split:hidden">
          Back to chat
        </Button>
        <p className="hidden min-w-0 flex-1 truncate pl-2.5 font-semibold wide:block">
          {document.name}
        </p>
        <PageControls
          pageIndex={pageIndex}
          pageCount={document.pages.length}
          onGoToPage={goToPage}
        />
        <div className="flex w-full flex-wrap items-center gap-1.5 wide:hidden">{fileTabs}</div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3.5">
        <PageSheet page={document.pages[pageIndex]} view={view} isOpen={isOpen} />
      </div>
    </section>
  );
}
