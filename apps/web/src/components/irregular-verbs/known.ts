"use client";

import { useCallback, useEffect, useState } from "react";

/** Verbs the learner got right on the first try in practice, kept on this device per user. */
export function useKnownVerbs(userId: string) {
  const key = `iv.known.${userId}`;
  const [known, setKnown] = useState<Set<string>>(new Set());
  useEffect(() => {
    try {
      setKnown(new Set(JSON.parse(localStorage.getItem(key) ?? "[]") as string[]));
    } catch {
      // Storage blocked or broken: start empty.
    }
  }, [key]);
  const add = useCallback(
    (base: string) =>
      setKnown((cur) => {
        const next = new Set(cur).add(base);
        try { localStorage.setItem(key, JSON.stringify([...next])); } catch { /* not saved */ }
        return next;
      }),
    [key],
  );
  return { known, add };
}
