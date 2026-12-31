type StarterQuestionsProps = {
  questions: string[];
  pageCount: number;
  onAsk: (question: string) => void;
};

export function StarterQuestions({ questions, pageCount, onAsk }: StarterQuestionsProps) {
  return (
    <div className="flex flex-col gap-7 pt-6 split:pt-18">
      <div>
        <h1 className="mb-2 text-[34px] leading-[1.15] font-semibold tracking-tight">
          What would you like to know?
        </h1>
        <p className="text-[17px] text-muted">
          I&apos;ve read {pageCount === 1 ? "the whole page" : `all ${pageCount} pages`} and I only
          answer from what&apos;s in {pageCount === 1 ? "it" : "them"}.
        </p>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(230px,100%),1fr))] gap-3">
        {questions.slice(0, 4).map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onAsk(question)}
            className="pressable min-h-16 rounded-[18px] border border-line bg-tint px-5 py-4 text-left text-[17px] leading-snug font-medium split:min-h-19"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}
