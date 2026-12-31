export function HeroPreview() {
  return (
    <div aria-hidden="true" className="hidden roomy:block">
      <div className="absolute top-6 right-[calc(100%+44px)] flex w-44 -rotate-7 flex-col gap-3 rounded-[14px] bg-panel px-5.5 pt-6.5 pb-8.5 shadow-float">
        <span className="h-3 w-3/5 rounded-full bg-ink" />
        <span className="h-2 rounded-full bg-bar" />
        <span className="h-2 rounded-full bg-bar" />
        <span className="-mx-1.5 flex h-5 items-center rounded-md bg-mark px-1.5">
          <span className="h-2 w-full rounded-full bg-[#2e8c6c]" />
        </span>
        <span className="h-2 rounded-full bg-bar" />
        <span className="h-2 w-3/4 rounded-full bg-bar" />
      </div>
      <div className="absolute bottom-8 left-[calc(100%+40px)] flex w-59 rotate-4 flex-col gap-2.5">
        <p className="self-end rounded-[18px] rounded-br-md bg-mint px-4 py-2.5 text-[15px]">
          How long can I keep it?
        </p>
        <div className="flex flex-col items-start gap-2.5 rounded-[18px] rounded-bl-md bg-panel px-4.5 py-4 shadow-float">
          <p className="text-lg font-semibold">Three days.</p>
          <p className="rounded-lg bg-mark px-2.5 py-0.5 text-sm font-semibold text-on-mark">
            Page 3
          </p>
        </div>
      </div>
    </div>
  );
}
