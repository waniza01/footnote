import { NumberBadge } from "@/components/ui/number-badge";
import { findPassage } from "@/features/documents/lib/passages";
import type { LibraryDocument } from "@/features/documents/types";
import type { Answer, Source } from "../types";
import { SourceCard } from "./source-card";

type FoundAnswerProps = {
  answer: Answer;
  documents: LibraryDocument[];
  activeSource: Source | null;
  onOpenSource: (source: Source, relatedSources: Source[]) => void;
};

export function FoundAnswer({ answer, documents, activeSource, onOpenSource }: FoundAnswerProps) {
  const { statements, sources } = answer;
  const places = sources.map(({ passageId }) => findPassage(documents, passageId));
  const describePlace = (index: number) => {
    const place = places[index];
    return place ? `${place.document.unit} ${place.pageIndex + 1}` : "";
  };

  return (
    <>
      <p dir="auto" className="text-xl leading-relaxed text-pretty">
        {statements.map(({ text, sourceNumber }, index) => (
          <span key={index}>
            {text}
            <button
              type="button"
              onClick={() => onOpenSource(sources[sourceNumber - 1], sources)}
              aria-label={`Show source ${sourceNumber}, ${describePlace(sourceNumber - 1)}`}
              className="pressable ms-1 me-0.5 rounded-full align-[2px]"
            >
              <NumberBadge>{sourceNumber}</NumberBadge>
            </button>{" "}
          </span>
        ))}
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(240px,100%),1fr))] gap-3">
        {sources.map((source, index) => (
          <SourceCard
            key={`${source.passageId}-${source.start}`}
            number={index + 1}
            place={describePlace(index)}
            fileName={documents.length > 1 ? places[index]?.document.name : undefined}
            quote={source.quote}
            isActive={source === activeSource}
            onSelect={() => onOpenSource(source, sources)}
          />
        ))}
      </div>
    </>
  );
}
