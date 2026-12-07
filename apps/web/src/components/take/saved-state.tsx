"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

/**
 * Keeps the place and answers of a multi-step lesson across a reload or a closed tab (this browser only).
 * One localStorage entry per learner + lesson: `{ [field]: value }`. Cleared when the lesson is finished.
 */
const ScopeContext = createContext<string | null>(null);

export function SavedScope({ scope, children }: { scope: string; children: React.ReactNode }) {
  return <ScopeContext.Provider value={scope}>{children}</ScopeContext.Provider>;
}

export const lessonScope = (userId: string, kind: string, id: string) => `lesson-progress:${userId}:${kind}:${id}`;

function readAll(scope: string): Record<string, unknown> {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(scope) ?? "null");
    return parsed && typeof parsed === "object" ? (parsed as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

export function clearSaved(scope: string | null) {
  if (!scope) return;
  try {
    localStorage.removeItem(scope);
  } catch {}
}

export function useSavedScope() {
  return useContext(ScopeContext);
}

/**
 * `useState` that survives a reload when the lesson is inside a `SavedScope`. The first render uses `initial` (so the server
 * and the browser agree); the saved value is applied right after. `accept` drops a saved value that no longer fits the lesson.
 */
export function useSavedState<T>(field: string, initial: T, accept: (saved: unknown) => saved is T = (saved): saved is T => saved !== undefined) {
  const scope = useContext(ScopeContext);
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(!scope);
  const acceptRef = useRef(accept);
  acceptRef.current = accept;

  useEffect(() => {
    if (!scope) return;
    const saved = readAll(scope)[field];
    if (acceptRef.current(saved)) setValue(saved);
    setReady(true);
  }, [scope, field]);

  useEffect(() => {
    if (!scope || !ready) return;
    try {
      localStorage.setItem(scope, JSON.stringify({ ...readAll(scope), [field]: value }));
    } catch {}
  }, [scope, field, ready, value]);

  const update = useCallback((next: T | ((previous: T) => T)) => setValue(next), []);
  return [value, update, ready] as const;
}
