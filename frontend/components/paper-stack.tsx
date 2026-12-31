type PaperStackProps = { width: number; symbol: "upload" | "text" };

const SYMBOLS = {
  upload: (
    <>
      <path d="M58 58V32M47 42l11-11 11 11" className="stroke-accent" strokeWidth="3.5" />
      <path d="M46 68h24" className="stroke-glow" strokeWidth="5" />
    </>
  ),
  text: <path d="M42 26h32M42 38h32M42 50h32M42 62h18" className="stroke-glow" strokeWidth="5" />,
};

export function PaperStack({ width, symbol }: PaperStackProps) {
  return (
    <svg
      aria-hidden="true"
      width={width}
      viewBox="0 0 116 96"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="17" y="18" width="50" height="64" rx="8" className="fill-mint" transform="rotate(-11 42 50)" />
      <rect x="50" y="18" width="50" height="64" rx="8" className="fill-mint" transform="rotate(11 75 50)" />
      <rect x="31" y="9" width="54" height="72" rx="9" className="fill-sheet stroke-accent" strokeWidth="2.5" />
      {SYMBOLS[symbol]}
    </svg>
  );
}
