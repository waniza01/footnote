import { countPages } from "@/features/documents/lib/passages";
import type { LibraryDocument } from "@/features/documents/types";
import type { Source, Turn, TurnResult } from "../types";
import { FailedAnswer } from "./failed-answer";
import { FoundAnswer } from "./found-answer";
import { MissingAnswer } from "./missing-answer";

export type TurnActions = {
  onOpenSource: (source: Source, relatedSources?: Source[]) => void;
  onRetry: (turn: Turn) => void;
};

type TurnViewProps = TurnActions & {
  turn: Turn;
  documents: LibraryDocument[];
  activeSource: Source | null;
};

export function TurnView({ turn, ...props }: TurnViewProps) {
  return (
    <article className="flex animate-rise flex-col gap-4">
      <h2
        dir="auto"
        className="max-w-[84%] self-end rounded-[20px] rounded-br-md bg-mint px-5 py-3 text-[17px] wrap-anywhere"
      >
        {turn.question}
      </h2>
      <TurnResultView result={turn.result} turn={turn} {...props} />
    </article>
  );
}

function TurnResultView({
  result,
  turn,
  documents,
  activeSource,
  onOpenSource,
  onRetry,
}: TurnViewProps & { result: TurnResult }) {
  if (result.status === "pending") {
    const total = countPages(documents);
    return (
      <p className="text-[17px] text-muted">
        Looking through {total === 1 ? "1 page" : `${total} pages`}…
      </p>
    );
  }
  if (result.status === "failed") {
    return <FailedAnswer message={result.message} onRetry={() => onRetry(turn)} />;
  }
  const { answer } = result;
  return answer.found ? (
    <FoundAnswer
      answer={answer}
      documents={documents}
      activeSource={activeSource}
      onOpenSource={onOpenSource}
    />
  ) : (
    <MissingAnswer closest={answer.closest} documents={documents} onOpenSource={onOpenSource} />
  );
}
