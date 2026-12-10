"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useRef, useTransition } from "react";

export interface ListFilterDef {
  key: string;
  label: string;
  options: { value: string; label: string }[];
  sticky?: boolean;
}

export interface ListFrameState {
  q: string;
  filters: Record<string, string>;
  page: number;
  size: number;
}

export type Patch = { q?: string; filters?: Record<string, string>; page?: number; size?: number };

const NAV_FALLBACK_MS = 2000;

export function useListNav() {
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const [pending, start] = useTransition();
  const latest = useRef("");
  const go = useCallback(
    (patch: Patch) => {
      const next = new URLSearchParams(search.toString());
      const put = (key: string, value: string) => (value ? next.set(key, value) : next.delete(key));
      if (patch.q !== undefined) put("q", patch.q.trim());
      for (const [key, value] of Object.entries(patch.filters ?? {})) put(key, value === "all" ? "" : value);
      if (patch.size !== undefined) put("size", patch.size ? String(patch.size) : "");
      if (patch.page !== undefined) put("page", patch.page > 1 ? String(patch.page) : "");
      else if (patch.q !== undefined || patch.filters || patch.size !== undefined) next.delete("page");
      const qs = next.toString();
      const target = qs ? `${pathname}?${qs}` : pathname;
      const from = window.location.pathname + window.location.search;
      latest.current = target;
      start(() => router.replace(target, { scroll: false }));
      window.setTimeout(() => {
        if (latest.current === target && window.location.pathname + window.location.search === from && from !== target)
          window.location.replace(target);
      }, NAV_FALLBACK_MS);
    },
    [router, pathname, search],
  );
  return { go, pending, search };
}
