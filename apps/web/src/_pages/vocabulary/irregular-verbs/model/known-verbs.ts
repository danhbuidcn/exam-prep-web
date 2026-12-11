"use client";

import { useCallback, useEffect, useState } from "react";

export function useKnownVerbs(userId: string) {
  const key = `irregularVerbs.known.${userId}`;
  const [known, setKnown] = useState<Set<string>>(new Set());
  useEffect(() => {
    try {
      setKnown(new Set(JSON.parse(localStorage.getItem(key) ?? "[]") as string[]));
    } catch {}
  }, [key]);
  const add = useCallback(
    (base: string) =>
      setKnown((cur) => {
        const next = new Set(cur).add(base);
        try {
          localStorage.setItem(key, JSON.stringify([...next]));
        } catch {}
        return next;
      }),
    [key],
  );
  return { known, add };
}
