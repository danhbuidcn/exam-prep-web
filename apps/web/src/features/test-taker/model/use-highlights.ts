"use client";

import { useEffect, useState } from "react";

export type Highlights = Record<string, [number, number][]>;

function merge(ranges: [number, number][]) {
  const merged: [number, number][] = [];
  for (const r of [...ranges].sort((a, b) => a[0] - b[0])) {
    const last = merged[merged.length - 1];
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1]);
    else merged.push([r[0], r[1]]);
  }
  return merged;
}

function selectedRange() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
  const range = selection.getRangeAt(0);
  const node = range.commonAncestorContainer;
  const holder = (node instanceof Element ? node : node.parentElement)?.closest("[data-hl]") as HTMLElement | null;
  if (!holder) return null;
  const before = document.createRange();
  before.selectNodeContents(holder);
  before.setEnd(range.startContainer, range.startOffset);
  const start = before.toString().length;
  const picked = { key: holder.dataset.hl!, start, end: start + range.toString().length };
  selection.removeAllRanges();
  return picked;
}

export function useHighlights(attemptId: string) {
  const [highlights, setHighlights] = useState<Highlights>({});
  const [notes, setNotes] = useState("");

  useEffect(() => {
    try {
      setHighlights(JSON.parse(localStorage.getItem(`hl:${attemptId}`) ?? "{}"));
      setNotes(localStorage.getItem(`notes:${attemptId}`) ?? "");
    } catch {}
  }, [attemptId]);
  useEffect(() => {
    try {
      localStorage.setItem(`hl:${attemptId}`, JSON.stringify(highlights));
      localStorage.setItem(`notes:${attemptId}`, notes);
    } catch {}
  }, [highlights, notes, attemptId]);

  const highlightSelection = () => {
    const picked = selectedRange();
    if (!picked) return;
    setHighlights((cur) => ({ ...cur, [picked.key]: merge([...(cur[picked.key] ?? []), [picked.start, picked.end]]) }));
  };
  const removeHighlight = (key: string, start: number) =>
    setHighlights((cur) => ({ ...cur, [key]: (cur[key] ?? []).filter((r) => r[0] !== start) }));

  return { highlights, notes, setNotes, highlightSelection, removeHighlight };
}
