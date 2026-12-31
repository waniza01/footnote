import { FileIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import { DropZone } from "./drop-zone";
import { HeroPreview } from "./hero-preview";

type UploadScreenProps = {
  error: string | null;
  onFiles: (files: File[]) => void;
  onOpenSample: () => void;
};

export function UploadScreen({ error, onFiles, onOpenSample }: UploadScreenProps) {
  return (
    <div className="flex min-h-dvh flex-col gap-6 overflow-hidden px-4.5 py-5 split:px-9 split:py-6.5">
      <header className="flex items-center justify-between gap-4">
        <Logo />
        <ThemeToggle />
      </header>
      <main className="flex flex-1 flex-col items-center justify-center gap-8">
        <div className="flex flex-col items-center gap-3.5 text-center">
          <h1 className="text-[42px] leading-[1.08] font-semibold tracking-[-0.035em] text-balance split:text-[62px]">
            Ask your documents anything
          </h1>
          <p className="max-w-130 text-[19px] text-balance text-muted">
            Clear answers from your own file, with the exact page beside them.
          </p>
        </div>
        <div className="relative w-full max-w-165">
          <HeroPreview />
          <DropZone onFiles={onFiles} />
        </div>
        {error && (
          <p role="alert" className="max-w-130 text-center font-semibold text-danger">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={onOpenSample}
          className="pressable flex min-h-15 items-center gap-3.5 rounded-full border border-line bg-panel py-2 pr-5.5 pl-3 text-left"
        >
          <span className="grid size-10.5 shrink-0 place-items-center rounded-full bg-tint-strong text-accent">
            <FileIcon />
          </span>
          <span>
            <span className="block font-semibold">No file? Try the sample handbook</span>
            <span className="block text-[15px] text-muted">6 pages about a tool library</span>
          </span>
        </button>
      </main>
      <footer className="mx-auto max-w-160 text-center text-[15px] text-pretty text-muted">
        Your file isn&apos;t saved, and it&apos;s gone when you close the tab. Its text is sent to
        an AI service to answer you, so please don&apos;t add anything private.
      </footer>
    </div>
  );
}
