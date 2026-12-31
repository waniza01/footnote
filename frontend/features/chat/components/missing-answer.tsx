import { NothingFoundIcon } from "@/components/icons";
import { countPages, findPassage } from "@/features/documents/lib/passages";
import type { LibraryDocument } from "@/features/documents/types";
import type { Source } from "../types";

type MissingAnswerProps = {
  closest: Source | null;
  documents: LibraryDocument[];
  onOpenSource: (source: Source) => void;
};

export function MissingAnswer({ closest, documents, onOpenSource }: MissingAnswerProps) {
  const place = closest && findPassage(documents, closest.passageId);
  const total = countPages(documents);
  return (
    <div className="flex flex-col gap-4.5 rounded-[22px] bg-quiet p-6">
      <div className="flex items-start gap-4">
        <span className="grid size-11.5 shrink-0 place-items-center rounded-full bg-panel text-muted">
          <NothingFoundIcon width="24" height="24" />
        </span>
        <div>
          <p className="text-xl font-semibold tracking-tight">
            That isn&apos;t in your {documents.length > 1 ? "documents" : "document"}
          </p>
          <p className="mt-1 text-[17px] text-pretty text-body">
            I checked {total > 1 ? `all ${total} pages` : "the whole page"} and found no answer, so
            I won&apos;t guess.
          </p>
        </div>
      </div>
      {closest && place && (
        <button
          type="button"
          onClick={() => onOpenSource(closest)}
          className="pressable flex flex-col gap-1.5 rounded-2xl border border-line bg-panel px-4.5 py-4 text-left"
        >
          <span className="text-[15px] font-semibold text-muted">
            Closest match, {place.document.unit.toLowerCase()} {place.pageIndex + 1}
          </span>
          <span dir="auto" className="line-clamp-3 wrap-anywhere">{closest.quote}</span>
        </button>
      )}
    </div>
  );
}
