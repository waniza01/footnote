export type Source = { passageId: string; quote: string; start: number; end: number };

export type Statement = { text: string; sourceNumber: number };

export type Answer = {
  found: boolean;
  statements: Statement[];
  sources: Source[];
  closest: Source | null;
};

export type TurnResult =
  | { status: "pending" }
  | { status: "answered"; answer: Answer }
  | { status: "failed"; message: string };

export type Turn = { id: string; question: string; result: TurnResult };
