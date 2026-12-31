import type { PastTurn } from "../api/ask-question";
import type { Turn } from "../types";

const REMEMBERED_TURNS = 3;

export function collectHistory(turns: Turn[]): PastTurn[] {
  return turns
    .flatMap(({ question, result }) =>
      result.status === "answered" && result.answer.found
        ? [{ question, answer: result.answer.statements.map(({ text }) => text).join(" ") }]
        : [],
    )
    .slice(-REMEMBERED_TURNS);
}
