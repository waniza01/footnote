import { NumberBadge } from "@/components/ui/number-badge";
import { classNames } from "@/lib/class-names";

type SourceCardProps = {
  number: number;
  place: string;
  fileName?: string;
  quote: string;
  isActive: boolean;
  onSelect: () => void;
};

export function SourceCard({ number, place, fileName, quote, isActive, onSelect }: SourceCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={isActive}
      className={classNames(
        "pressable flex flex-col gap-2 rounded-[18px] border-2 px-4.5 py-4 text-left",
        isActive ? "border-accent bg-active" : "border-line bg-panel dark:bg-tint",
      )}
    >
      <span className="flex items-center gap-2 text-[15px] font-semibold text-accent-text">
        <NumberBadge>{number}</NumberBadge>
        {place}
      </span>
      <span dir="auto" className="line-clamp-5 wrap-anywhere text-body">{quote}</span>
      {fileName && <span className="text-sm wrap-anywhere text-muted">{fileName}</span>}
    </button>
  );
}
