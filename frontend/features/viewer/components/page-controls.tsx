import { NextIcon, PreviousIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";

type PageControlsProps = {
  pageIndex: number;
  pageCount: number;
  onGoToPage: (pageIndex: number) => void;
};

export function PageControls({ pageIndex, pageCount, onGoToPage }: PageControlsProps) {
  return (
    <div className="ml-auto flex items-center rounded-full bg-panel">
      <Button
        variant="plain"
        size="icon"
        aria-label="Previous page"
        disabled={pageIndex === 0}
        onClick={() => onGoToPage(pageIndex - 1)}
        className="disabled:opacity-35"
      >
        <PreviousIcon />
      </Button>
      <span className="text-[15px] font-medium whitespace-nowrap">
        {pageIndex + 1} of {pageCount}
      </span>
      <Button
        variant="plain"
        size="icon"
        aria-label="Next page"
        disabled={pageIndex === pageCount - 1}
        onClick={() => onGoToPage(pageIndex + 1)}
        className="disabled:opacity-35"
      >
        <NextIcon />
      </Button>
    </div>
  );
}
