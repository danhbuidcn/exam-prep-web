"use client";

import type { PronLearnerItem } from "@exam-prep/core";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { slash, type Checked, type Draft } from "../model/item-draft";

export function SortStage({
  item,
  draft,
  checked,
  locale,
  onDraft,
  onPickFirst,
}: {
  item: PronLearnerItem;
  draft: Draft;
  checked: Checked | null;
  locale: Locale;
  onDraft: (draft: Draft) => void;
  onPickFirst: () => void;
}) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const full = checked?.item ?? null;
  const done = checked != null;
  const words = item.words ?? [];
  const bins = item.bins ?? [];
  const binOf = new Map((full?.words ?? []).map(([, b], i) => [i, b] as const));
  const bank = words.map((word, i) =>
    draft.place[i] == null ? (
      <button
        key={i}
        type="button"
        className="pn-chip"
        aria-pressed={draft.pick === i}
        onClick={() => onDraft({ ...draft, pick: draft.pick === i ? null : i })}
      >
        {word}
      </button>
    ) : null,
  );
  const put = (bin: string) => {
    if (done) return;
    if (draft.pick == null) return onPickFirst();
    const place = [...draft.place];
    place[draft.pick] = bin;
    onDraft({ ...draft, place, pick: null });
  };
  return (
    <>
      <div className="pn-bank" aria-label={tr("pronunciation.bank")}>
        {bank.some(Boolean) ? bank : !done && <span className="pn-hintline">{tr("pronunciation.bankEmpty")}</span>}
      </div>
      <div className="pn-bins">
        {bins.map((bin) => (
          <div
            key={bin}
            className={cn("pn-bin", draft.pick != null && !done && "can")}
            role="button"
            tabIndex={0}
            aria-label={tr("pronunciation.bin", { b: slash(bin) })}
            onClick={() => put(bin)}
            onKeyDown={(e) => {
              if (e.target === e.currentTarget && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                put(bin);
              }
            }}
          >
            <span className="pn-bin-h">{slash(bin)}</span>
            {words.map((word, i) => {
              if (draft.place[i] !== bin) return null;
              const right = binOf.get(i);
              return (
                <button
                  key={i}
                  type="button"
                  className={cn("pn-chip in", full && (right === bin ? "ok" : "bad"))}
                  disabled={done}
                  onClick={(e) => {
                    e.stopPropagation();
                    const place = [...draft.place];
                    place[i] = null;
                    onDraft({ ...draft, place });
                  }}
                >
                  {word}
                  {full && right !== bin && right && <small>→ {slash(right)}</small>}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </>
  );
}
