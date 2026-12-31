import { Button } from "@/components/ui/button";
import { FilePicker } from "@/features/documents/components/file-picker";
import { LibraryNotice } from "@/features/documents/components/library-notice";
import type { LibraryProps } from "./library-props";

export function FileTabs(props: LibraryProps) {
  const { documents, selectedId, reading, error, onSelect, onAddFiles } = props;
  return (
    <>
      {documents.map(({ id, name }) => (
        <Button
          key={id}
          variant={id === selectedId ? "outline" : "plain"}
          onClick={() => onSelect(id)}
          aria-pressed={id === selectedId}
          className="max-w-60 shrink!"
        >
          <span className="truncate">{name}</span>
        </Button>
      ))}
      <FilePicker variant="plain" onFiles={onAddFiles} className="text-accent-text!">
        Add file
      </FilePicker>
      <LibraryNotice reading={reading} error={error} />
    </>
  );
}
