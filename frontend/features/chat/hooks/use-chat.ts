import { useCallback, useRef, useState } from "react";
import { collectPassages } from "@/features/documents/lib/passages";
import type { LibraryDocument } from "@/features/documents/types";
import { askQuestion } from "../api/ask-question";
import { collectHistory } from "../lib/history";
import type { Answer, Turn, TurnResult } from "../types";

export function useChat(documents: LibraryDocument[], onAnswer: (answer: Answer) => void) {
  const [turns, setTurns] = useState<Turn[]>([]);
  const activeRequest = useRef<AbortController | null>(null);
  const isBusy = turns.at(-1)?.result.status === "pending";

  async function requestAnswer(question: string, earlierTurns: Turn[]) {
    const request = new AbortController();
    activeRequest.current = request;
    const turn: Turn = { id: crypto.randomUUID(), question, result: { status: "pending" } };
    setTurns([...earlierTurns, turn]);

    const result = await loadResult(question, earlierTurns, request.signal);
    if (request.signal.aborted) return;
    setTurns([...earlierTurns, { ...turn, result }]);
    if (result.status === "answered") onAnswer(result.answer);
  }

  async function loadResult(
    question: string,
    earlierTurns: Turn[],
    signal: AbortSignal,
  ): Promise<TurnResult> {
    try {
      const passages = collectPassages(documents);
      const history = collectHistory(earlierTurns);
      return { status: "answered", answer: await askQuestion({ question, passages, history }, signal) };
    } catch (error) {
      return { status: "failed", message: error instanceof Error ? error.message : String(error) };
    }
  }

  async function ask(text: string) {
    const question = text.trim();
    if (question && !isBusy) await requestAnswer(question, turns);
  }

  async function retry(failedTurn: Turn) {
    const earlierTurns = turns.filter(({ id }) => id !== failedTurn.id);
    if (!isBusy) await requestAnswer(failedTurn.question, earlierTurns);
  }

  const clear = useCallback(() => {
    activeRequest.current?.abort();
    setTurns([]);
  }, []);

  return { turns, isBusy, ask, retry, clear };
}
