import { type DragEvent, useState } from "react";
import { PaperStack } from "@/components/paper-stack";
import { classNames } from "@/lib/class-names";
import { FilePicker } from "./file-picker";

export function DropZone({ onFiles }: { onFiles: (files: File[]) => void }) {
  const [isDragging, setIsDragging] = useState(false);

  function handleDragOver(event: DragEvent) {
    event.preventDefault();
    setIsDragging(true);
  }

  function handleDrop(event: DragEvent) {
    event.preventDefault();
    setIsDragging(false);
    onFiles([...event.dataTransfer.files]);
  }

  return (
    <div className="rounded-[30px] bg-panel p-3.5 shadow-lift">
      <div
        onDragOver={handleDragOver}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        className={classNames(
          "flex flex-col items-center gap-4.5 rounded-[20px] border-2 border-dashed px-6 py-10 text-center transition-colors",
          isDragging ? "border-accent bg-tint-strong" : "border-dash bg-tint",
        )}
      >
        <PaperStack width={116} symbol="upload" />
        <div>
          <p className="text-[22px] font-semibold tracking-tight">Drop your file here</p>
          <p className="text-muted">PDF, Word or text</p>
        </div>
        <FilePicker variant="primary" size="large" onFiles={onFiles}>
          Choose a file
        </FilePicker>
      </div>
    </div>
  );
}
