import { useEffect, useRef } from "react";
import type { Source } from "@/features/chat/types";
import type { Block, DocumentPage } from "@/features/documents/types";
import { classNames } from "@/lib/class-names";
import type { View } from "../hooks/use-viewer";
import { splitHighlights } from "../lib/split-highlights";

type PageSheetProps = { page: DocumentPage; view: View; isOpen: boolean };

const HIGHLIGHT_STYLES = {
  active: "animate-sweep text-on-mark [--highlight-color:var(--mark)]",
  related: "text-inherit [--highlight-color:var(--mark-soft)]",
};

export function PageSheet({ page, view, isOpen }: PageSheetProps) {
  const { activeSource, relatedSources } = view;
  const sheet = useRef<HTMLElement>(null);
  const sources = activeSource ? [activeSource, ...relatedSources] : relatedSources;

  useEffect(() => {
    const target = sheet.current?.querySelector("[data-active]") ?? sheet.current;
    target?.scrollIntoView({ block: target === sheet.current ? "start" : "center" });
  }, [view, isOpen]);

  return (
    <article
      ref={sheet}
      className="min-h-full rounded-[14px] bg-sheet px-6.5 py-7.5 font-serif text-[19px] leading-[1.75] wrap-anywhere split:px-11.5 split:py-11"
    >
      {page.blocks.length === 0 && (
        <p className="text-muted">There&apos;s no text to read on this page.</p>
      )}
      {page.blocks.map((block) => (
        <BlockView
          key={block.id}
          block={block}
          activeSource={activeSource}
          sources={sources.filter(({ passageId }) => passageId === block.id)}
        />
      ))}
    </article>
  );
}

type BlockViewProps = { block: Block; activeSource: Source | null; sources: Source[] };

function BlockView({ block, activeSource, sources }: BlockViewProps) {
  const Tag = block.kind === "heading" ? "h3" : "p";
  const highlights = sources.map((source) => ({ ...source, isActive: source === activeSource }));
  return (
    <Tag
      dir="auto"
      className={
        block.kind === "heading"
          ? "mb-5 text-[31px] leading-tight font-semibold tracking-tight not-first:mt-8"
          : "mb-4.5"
      }
    >
      {splitHighlights(block.text, highlights).map(({ text, highlight }, index) =>
        highlight ? (
          <mark
            key={index}
            data-active={highlight === "active" ? "" : undefined}
            className={classNames("highlight", HIGHLIGHT_STYLES[highlight])}
          >
            {text}
          </mark>
        ) : (
          text
        ),
      )}
    </Tag>
  );
}
