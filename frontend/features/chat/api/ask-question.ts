import type { Passage } from "@/features/documents/lib/passages";
import { postJson } from "@/lib/http";
import type { Answer } from "../types";

export type PastTurn = { question: string; answer: string };

type QuestionRequest = { question: string; passages: Passage[]; history: PastTurn[] };

export async function askQuestion(request: QuestionRequest, signal: AbortSignal): Promise<Answer> {
  return postJson<Answer>("/api/questions", request, signal);
}
