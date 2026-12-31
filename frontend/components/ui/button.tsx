import type { ComponentProps } from "react";
import { classNames } from "@/lib/class-names";

const VARIANTS = {
  primary: "bg-accent text-on-accent",
  outline: "border border-line bg-panel text-ink",
  soft: "bg-tint-strong text-accent-text",
  plain: "text-ink",
  quiet: "text-muted",
};

const SIZES = {
  icon: "size-11 rounded-full",
  small: "min-h-11 rounded-full px-4 text-[15px]",
  large: "min-h-13 rounded-full px-7 text-[17px]",
};

export type ButtonStyle = { variant?: keyof typeof VARIANTS; size?: keyof typeof SIZES };

export type ButtonProps = ComponentProps<"button"> & ButtonStyle;

export function buttonClass({ variant = "outline", size = "small" }: ButtonStyle = {}): string {
  return classNames(
    "pressable inline-flex shrink-0 items-center justify-center gap-2 font-semibold",
    VARIANTS[variant],
    SIZES[size],
  );
}

export function Button({ variant, size, className, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      className={classNames(buttonClass({ variant, size }), className)}
    />
  );
}
