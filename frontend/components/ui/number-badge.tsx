export function NumberBadge({ children }: { children: number }) {
  return (
    <span className="inline-grid size-6 place-items-center rounded-full bg-mark text-[13px] leading-none font-semibold text-on-mark">
      {children}
    </span>
  );
}
