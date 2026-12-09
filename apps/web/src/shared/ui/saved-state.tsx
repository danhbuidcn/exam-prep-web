"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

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

export function useSavedState<T>(
  field: string,
  initial: T,
  accept: (saved: unknown) => saved is T = (saved): saved is T => saved !== undefined,
) {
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
