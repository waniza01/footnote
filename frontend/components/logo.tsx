import { classNames } from "@/lib/class-names";

export function Logo({ nameClassName }: { nameClassName?: string }) {
  return (
    <div className="flex items-center gap-2.5 text-xl font-semibold tracking-tight">
      <svg role="img" aria-label="Footnote" width="34" height="34" viewBox="0 0 34 34" fill="none">
        <rect width="34" height="34" rx="11" className="fill-brand" />
        <path
          d="M10 11.5h14M10 17h14M10 22.5h6"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="22.5" cy="22.5" r="2.8" fill="#A9EBCB" />
      </svg>
      <span aria-hidden="true" className={classNames(nameClassName)}>
        Footnote
      </span>
    </div>
  );
}
