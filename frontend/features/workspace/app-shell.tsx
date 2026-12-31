"use client";

import { ChatPanel } from "@/features/chat/components/chat-panel";
import { useChat } from "@/features/chat/hooks/use-chat";
import { ReadingScreen } from "@/features/documents/components/reading-screen";
import { UploadScreen } from "@/features/documents/components/upload-screen";
import { useDocuments } from "@/features/documents/hooks/use-documents";
import { DocumentViewer } from "@/features/viewer/components/document-viewer";
import { useViewer } from "@/features/viewer/hooks/use-viewer";
import { CompactHeader } from "./compact-header";
import { FileTabs } from "./file-tabs";
import type { LibraryProps } from "./library-props";
import { Sidebar } from "./sidebar";

export function AppShell() {
  const { documents, reading, error, addFiles, openSample, removeAll } = useDocuments();
  const viewer = useViewer(documents);
  const chat = useChat(documents, viewer.showAnswer);

  function startOver() {
    removeAll();
    chat.clear();
    viewer.reset();
  }

  async function addMoreFiles(files: File[]) {
    await addFiles(files);
    viewer.showNewest();
  }

  if (!viewer.document) {
    return reading ? (
      <ReadingScreen reading={reading} onCancel={startOver} />
    ) : (
      <UploadScreen error={error} onFiles={addFiles} onOpenSample={openSample} />
    );
  }

  const library: LibraryProps = {
    documents,
    selectedId: viewer.document.id,
    reading,
    error,
    onSelect: viewer.selectDocument,
    onAddFiles: addMoreFiles,
  };

  return (
    <div className="flex h-dvh gap-3.5 overflow-hidden split:p-3.5">
      <Sidebar {...library} onStartOver={startOver} />
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden bg-panel split:rounded-3xl">
        <CompactHeader onViewFile={viewer.open} onStartOver={startOver} />
        <ChatPanel
          turns={chat.turns}
          isBusy={chat.isBusy}
          documents={documents}
          activeSource={viewer.view.activeSource}
          onAsk={chat.ask}
          onRetry={chat.retry}
          onOpenSource={viewer.openSource}
        />
      </main>
      <DocumentViewer
        viewer={viewer}
        document={viewer.document}
        fileTabs={<FileTabs {...library} />}
      />
    </div>
  );
}
