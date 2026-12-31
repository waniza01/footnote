import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { countPages } from "@/features/documents/lib/passages";
import type { LibraryDocument } from "@/features/documents/types";
import { classNames } from "@/lib/class-names";
import type { Source, Turn } from "../types";
import { Composer } from "./composer";
import { StarterQuestions } from "./starter-questions";
import { type TurnActions, TurnView } from "./turn-view";

type ChatPanelProps = TurnActions & {
  turns: Turn[];
  isBusy: boolean;
  documents: LibraryDocument[];
  activeSource: Source | null;
  onAsk: (question: string) => void;
};

export function ChatPanel({ turns, isBusy, documents, onAsk, ...turnProps }: ChatPanelProps) {
  const lastTurn = useRef<HTMLDivElement>(null);
  const questions = [...new Set(documents.flatMap((document) => document.starterQuestions))];
  const askedQuestions = new Set(turns.map(({ question }) => question));
  const suggestions = questions.filter((question) => !askedQuestions.has(question)).slice(0, 2);
  const lastStatus = turns.at(-1)?.result.status;

  useEffect(() => {
    lastTurn.current?.scrollIntoView({ block: "nearest" });
  }, [turns.length, lastStatus]);

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto px-4.5 pt-6 pb-6 split:px-8 split:pt-8">
        <div aria-live="polite" className="mx-auto flex max-w-155 flex-col gap-6.5">
          {turns.length === 0 && (
            <StarterQuestions
              questions={questions}
              pageCount={countPages(documents)}
              onAsk={onAsk}
            />
          )}
          {turns.map((turn, index) => (
            <div
              key={turn.id}
              ref={index === turns.length - 1 ? lastTurn : undefined}
              className="scroll-mb-6"
            >
              <TurnView turn={turn} documents={documents} {...turnProps} />
            </div>
          ))}
        </div>
      </div>
      <div className="shrink-0 px-4.5 pb-5 split:px-8">
        <div className="mx-auto flex max-w-155 flex-col gap-3">
          {turns.length > 0 && !isBusy && (
            <div className="flex flex-wrap gap-2">
              {suggestions.map((question, index) => (
                <Button
                  key={question}
                  onClick={() => onAsk(question)}
                  className={classNames("font-medium!", index > 0 && "max-split:hidden")}
                >
                  {question}
                </Button>
              ))}
            </div>
          )}
          <Composer isBusy={isBusy} onAsk={onAsk} />
        </div>
      </div>
    </>
  );
}
