import { PaperStack } from "@/components/paper-stack";
import { Button } from "@/components/ui/button";
import type { ReadingStatus } from "../hooks/use-documents";

type ReadingScreenProps = { reading: ReadingStatus; onCancel: () => void };

export function ReadingScreen({ reading, onCancel }: ReadingScreenProps) {
  const { fileName, progress } = reading;
  const percentage = progress ? (progress.current / progress.total) * 100 : 0;
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 p-6 text-center">
      <PaperStack width={150} symbol="text" />
      <h1 className="max-w-140 text-[28px] leading-tight font-semibold tracking-tight wrap-anywhere">
        Reading {fileName}
      </h1>
      <div className="h-2 w-65 overflow-hidden rounded-full bg-track">
        <div
          className="h-full rounded-full bg-accent transition-[width]"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <p role="status" className="text-muted">
        {progress ? `Page ${progress.current} of ${progress.total}` : "Opening your file"}
      </p>
      <Button variant="quiet" onClick={onCancel}>
        Cancel
      </Button>
    </main>
  );
}
