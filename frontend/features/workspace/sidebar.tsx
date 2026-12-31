import { FileIcon } from "@/components/icons";
import { Logo } from "@/components/logo";
import { Button } from "@/components/ui/button";
import { FilePicker } from "@/features/documents/components/file-picker";
import { LibraryNotice } from "@/features/documents/components/library-notice";
import { describeLength } from "@/features/documents/lib/passages";
import { ThemeToggle } from "@/features/theme/theme-toggle";
import { classNames } from "@/lib/class-names";
import type { LibraryProps } from "./library-props";

type SidebarProps = LibraryProps & { onStartOver: () => void };

export function Sidebar({ onStartOver, ...library }: SidebarProps) {
  const { documents, selectedId, reading, error, onSelect, onAddFiles } = library;
  return (
    <aside className="hidden w-58 shrink-0 flex-col gap-5.5 py-3 pr-1.5 pl-2.5 wide:flex">
      <Logo />
      <nav aria-label="Your files" className="flex min-h-0 flex-col gap-1.5 overflow-y-auto">
        <p className="pb-0.5 pl-1 text-sm font-semibold text-muted">Your files</p>
        {documents.map((document) => (
          <button
            key={document.id}
            type="button"
            onClick={() => onSelect(document.id)}
            aria-current={document.id === selectedId}
            className={classNames(
              "pressable flex min-h-14 shrink-0 items-center gap-2.5 rounded-[14px] px-2.5 py-1.5 text-left",
              document.id === selectedId && "bg-tint-strong",
            )}
          >
            <FileIcon className="shrink-0 text-accent" />
            <span className="min-w-0">
              <span className="line-clamp-2 text-[15px] leading-snug font-semibold wrap-anywhere">
                {document.name}
              </span>
              <span className="block text-sm text-muted">{describeLength(document)}</span>
            </span>
          </button>
        ))}
        <FilePicker
          variant="plain"
          onFiles={onAddFiles}
          className="rounded-[14px]! border-[1.5px] border-dashed border-dash text-accent-text!"
        >
          Add another file
        </FilePicker>
        <LibraryNotice reading={reading} error={error} />
      </nav>
      <div className="mt-auto flex flex-col gap-3">
        <p className="px-1 text-sm text-muted">
          Files stay in this tab and are gone when you close it.
        </p>
        <ThemeToggle variant="plain" className="justify-start! px-1!" />
        <Button onClick={onStartOver} className="rounded-[14px]!">
          Start over
        </Button>
      </div>
    </aside>
  );
}
