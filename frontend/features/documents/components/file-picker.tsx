import type { ChangeEvent, ReactNode } from "react";
import { type ButtonStyle, buttonClass } from "@/components/ui/button";
import { classNames } from "@/lib/class-names";
import { ACCEPTED_FILES } from "../readers";

type FilePickerProps = ButtonStyle & {
  onFiles: (files: File[]) => void;
  className?: string;
  children: ReactNode;
};

export function FilePicker({ onFiles, variant, size, className, children }: FilePickerProps) {
  function handleChange({ currentTarget }: ChangeEvent<HTMLInputElement>) {
    onFiles([...(currentTarget.files ?? [])]);
    currentTarget.value = "";
  }

  return (
    <label
      className={classNames(
        buttonClass({ variant, size }),
        "cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-glow",
        className,
      )}
    >
      <input type="file" accept={ACCEPTED_FILES} multiple onChange={handleChange} className="sr-only" />
      {children}
    </label>
  );
}
