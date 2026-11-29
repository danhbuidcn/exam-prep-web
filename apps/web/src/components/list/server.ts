// Helpers for server pages that render a long list (no "use client": pages and components both import it).
import type { ListResult } from "@exam-prep/shared";
import type { ListFilterDef, ListFrameState } from "./list-frame";

export type SearchParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** API path with the list parameters of the page URL (`q`, `page`, `size`, `offset`, `limit` and the filter keys) passed through. */
export function listApiPath(path: string, search: SearchParams, filterKeys: readonly string[], extra: Record<string, string> = {}) {
  const params = new URLSearchParams();
  for (const key of ["q", "page", "size", ...filterKeys]) {
    const value = first(search[key]);
    if (value) params.set(key, value);
  }
  for (const [key, value] of Object.entries(extra)) params.set(key, value);
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

/** What the toolbar shows: the search, filters and page the API actually applied. */
export const frameStateOf = (result: ListResult<unknown>, defaultSize: number): ListFrameState => ({
  q: result.q,
  filters: result.filters,
  page: result.page ?? 1,
  size: result.size ?? defaultSize,
});

export const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;

export const levelOptions = (levels: readonly string[] = LEVELS): ListFilterDef["options"] => levels.map((v) => ({ value: v, label: v }));
