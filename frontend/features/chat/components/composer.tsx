import { type FormEvent, useState } from "react";
import { ArrowUpIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

const LONGEST_QUESTION = 1000;

type ComposerProps = { isBusy: boolean; onAsk: (question: string) => void };

export function Composer({ isBusy, onAsk }: ComposerProps) {
  const [draft, setDraft] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (isBusy || !draft.trim()) return;
    onAsk(draft);
    setDraft("");
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex items-center gap-2 rounded-full border-[1.5px] border-field bg-panel py-1.5 pr-1.5 pl-6 shadow-field focus-within:outline-3 focus-within:outline-offset-2 focus-within:outline-glow"
    >
      <input
        type="text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        maxLength={LONGEST_QUESTION}
        autoComplete="off"
        aria-label="Ask a question about your document"
        placeholder="Ask about your document"
        className="h-12 min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted"
      />
      <Button
        type="submit"
        variant="primary"
        size="icon"
        aria-label="Ask"
        aria-disabled={isBusy || !draft.trim()}
        className="size-12!"
      >
        <ArrowUpIcon />
      </Button>
    </form>
  );
}
