"use client";

import type { ReactNode } from "react";
import type { TestSection } from "@exam-prep/shared";
import type { Highlights } from "../model/use-highlights";

export function ReadingPassage({
  section,
  highlights,
  onSelect,
  onRemove,
}: {
  section: TestSection;
  highlights: Highlights;
  onSelect: () => void;
  onRemove: (key: string, start: number) => void;
}) {
  return (
    <article className="space-y-4 text-base leading-7" onMouseUp={onSelect} onTouchEnd={onSelect}>
      <h2 className="text-xl font-semibold">{section.title}</h2>
      {section.paragraphs?.map((p) => {
        const key = `${section.partNumber}:${p.label}`;
        const parts: ReactNode[] = [];
        let at = 0;
        for (const [start, end] of highlights[key] ?? []) {
          if (start > at) parts.push(p.text.slice(at, start));
          parts.push(
            <mark key={start} onClick={() => onRemove(key, start)} className="cursor-pointer rounded bg-hl-yellow px-0.5 text-foreground">
              {p.text.slice(start, end)}
            </mark>,
          );
          at = end;
        }
        parts.push(p.text.slice(at));
        return (
          <p key={p.label}>
            <span className="mr-2 font-semibold text-primary-text">{p.label}</span>
            <span data-hl={key}>{parts}</span>
          </p>
        );
      })}
    </article>
  );
}
