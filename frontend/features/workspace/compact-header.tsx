import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/features/theme/theme-toggle";

type CompactHeaderProps = { onViewFile: () => void; onStartOver: () => void };

export function CompactHeader({ onViewFile, onStartOver }: CompactHeaderProps) {
  return (
    <header className="flex min-h-16 shrink-0 items-center justify-between gap-3 border-b border-line px-4.5 py-2 split:px-8 wide:hidden">
      <Logo nameClassName="max-split:hidden" />
      <div className="flex items-center gap-1">
        <Button variant="soft" onClick={onViewFile} className="split:hidden">
          View file
        </Button>
        <ThemeToggle isCompact variant="plain" size="icon" />
        <Button variant="quiet" onClick={onStartOver} className="px-2.5!">
          Start over
        </Button>
      </div>
    </header>
  );
}
