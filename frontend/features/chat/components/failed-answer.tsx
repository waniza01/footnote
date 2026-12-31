import { Button } from "@/components/ui/button";

type FailedAnswerProps = { message: string; onRetry: () => void };

export function FailedAnswer({ message, onRetry }: FailedAnswerProps) {
  return (
    <div role="alert" className="flex flex-col items-start gap-4 rounded-[22px] bg-quiet p-6">
      <p className="text-[17px] text-pretty">{message}</p>
      <Button onClick={onRetry}>Try again</Button>
    </div>
  );
}
