import type { ReadingStatus } from "../hooks/use-documents";

type LibraryNoticeProps = { reading: ReadingStatus | null; error: string | null };

export function LibraryNotice({ reading, error }: LibraryNoticeProps) {
  if (reading) {
    return (
      <p role="status" className="px-1 text-sm wrap-anywhere text-muted">
        Reading {reading.fileName}…
      </p>
    );
  }
  if (error) {
    return (
      <p role="alert" className="px-1 text-sm font-semibold text-danger">
        {error}
      </p>
    );
  }
  return null;
}
