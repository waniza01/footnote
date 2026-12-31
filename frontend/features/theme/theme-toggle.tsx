import { MoonIcon, SunIcon } from "@/components/icons";
import { Button, type ButtonProps } from "@/components/ui/button";
import { toggleTheme } from "./theme";

type ThemeToggleProps = Pick<ButtonProps, "variant" | "size" | "className"> & {
  isCompact?: boolean;
};

export function ThemeToggle({ isCompact = false, ...buttonProps }: ThemeToggleProps) {
  const labelClass = isCompact ? "sr-only" : "";
  return (
    <Button {...buttonProps} onClick={toggleTheme}>
      <span className="flex items-center gap-2 dark:hidden">
        <MoonIcon />
        <span className={labelClass}>Dark mode</span>
      </span>
      <span className="hidden items-center gap-2 dark:flex">
        <SunIcon />
        <span className={labelClass}>Light mode</span>
      </span>
    </Button>
  );
}
