// Long-list contract (docs/specs/design/lists.md): one parser + one runner for every list screen and endpoint.
// Pure (no I/O), so the server pages, the Hono API and the client toolbar share it.

export type ListMode = "page" | "more";

/** What one list screen declares: how it pages, what the search matches and which filters exist. */
export interface ListSpec<T> {
  mode: ListMode;
  /** Default page size (`page` mode) or first batch / batch size (`more` mode). */
  size: number;
  /** Text matched by the search box (accents and case are ignored). */
  text: (item: T) => string;
  /** A second way to match the search besides `text` (e.g. a word inside a group). `needle` is already folded. */
  extra?: (item: T, needle: string) => boolean;
  /** Filter key → the value(s) of an item for that key. An item matches a chosen value when it is one of them. */
  filters?: Record<string, (item: T) => string | readonly string[] | null | undefined>;
  /** Optional whitelist per filter key; any other value is dropped. */
  values?: Record<string, readonly string[]>;
}

export interface ListParams {
  q: string;
  filters: Record<string, string>;
  page: number;
  size: number;
  offset: number;
  limit: number;
}

export interface ListResult<T> {
  items: T[];
  total: number;
  /** The search and filters that were applied (unknown values dropped), so a page can show them as chips. */
  q: string;
  filters: Record<string, string>;
  /** `page` mode only. */
  page?: number;
  size?: number;
  /** `more` mode only. */
  offset?: number;
  limit?: number;
  /** Per filter key, per value: how many results the list would have if that value were chosen (`all`: with the key unset). */
  facets: Record<string, Record<string, number>>;
}

export const MAX_QUERY = 60;
export const MAX_SIZE = 100;
/** Page-size multipliers the user can pick (stored per device). */
export const SIZE_MULTIPLIERS = [1, 2, 4] as const;

/** Lower-case, strip accents (including Vietnamese đ) so `thuc pham` matches "thực phẩm". */
export function foldText(value: string): string {
  return value.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "d").toLowerCase();
}

type Raw = Record<string, string | string[] | undefined> | URLSearchParams;

function read(raw: Raw, key: string): string | undefined {
  if (raw instanceof URLSearchParams) return raw.get(key) ?? undefined;
  const v = raw[key];
  return Array.isArray(v) ? v[0] : v;
}

const toInt = (v: string | undefined, fallback: number) => {
  const n = Number.parseInt(v ?? "", 10);
  return Number.isFinite(n) ? n : fallback;
};

/** Reads `q`, the filter keys, `page`/`size` (page mode) and `offset`/`limit` (more mode). Unknown keys and values are ignored. */
export function parseListParams<T>(raw: Raw, spec: ListSpec<T>): ListParams {
  const q = (read(raw, "q") ?? "").trim().slice(0, MAX_QUERY);
  const filters: Record<string, string> = {};
  for (const key of Object.keys(spec.filters ?? {})) {
    const value = (read(raw, key) ?? "").trim();
    if (!value || value === "all") continue;
    const allowed = spec.values?.[key];
    if (allowed && !allowed.includes(value)) continue;
    filters[key] = value;
  }
  const size = Math.min(MAX_SIZE, Math.max(1, toInt(read(raw, "size"), spec.size)));
  const limit = Math.min(MAX_SIZE, Math.max(1, toInt(read(raw, "limit"), spec.size)));
  return {
    q,
    filters,
    page: Math.max(1, toInt(read(raw, "page"), 1)),
    size: spec.mode === "page" ? size : spec.size,
    offset: Math.max(0, toInt(read(raw, "offset"), 0)),
    limit: spec.mode === "more" ? limit : spec.size,
  };
}

function valuesOf<T>(spec: ListSpec<T>, key: string, item: T): readonly string[] {
  const v = spec.filters?.[key]?.(item);
  if (v == null) return [];
  return typeof v === "string" ? [v] : v;
}

function matches<T>(spec: ListSpec<T>, item: T, needle: string, filters: Record<string, string>, skip?: string): boolean {
  if (needle && !foldText(spec.text(item)).includes(needle) && !spec.extra?.(item, needle)) return false;
  for (const [key, chosen] of Object.entries(filters)) {
    if (key !== skip && !valuesOf(spec, key, item).includes(chosen)) return false;
  }
  return true;
}

/** Filters, searches and cuts one page out of `items` (already in the screen's stable order). */
export function runList<T>(items: readonly T[], params: ListParams, spec: ListSpec<T>): ListResult<T> {
  const needle = foldText(params.q).trim();
  // A value no item has (typo, stale link) is ignored instead of emptying the list.
  const chosen = Object.fromEntries(
    Object.entries(params.filters).filter(([key, value]) => items.some((item) => valuesOf(spec, key, item).includes(value))),
  );
  params = { ...params, filters: chosen };
  const hits = items.filter((item) => matches(spec, item, needle, params.filters));

  const facets: Record<string, Record<string, number>> = {};
  for (const key of Object.keys(spec.filters ?? {})) {
    const counts: Record<string, number> = { all: 0 };
    for (const item of items) {
      if (!matches(spec, item, needle, params.filters, key)) continue;
      counts.all++;
      for (const value of valuesOf(spec, key, item)) counts[value] = (counts[value] ?? 0) + 1;
    }
    facets[key] = counts;
  }

  const total = hits.length;
  if (spec.mode === "more") {
    const offset = Math.min(params.offset, total);
    return { items: hits.slice(offset, offset + params.limit), total, q: params.q, filters: chosen, offset, limit: params.limit, facets };
  }
  const pages = Math.max(1, Math.ceil(total / params.size));
  const page = Math.min(params.page, pages);
  return { items: hits.slice((page - 1) * params.size, page * params.size), total, q: params.q, filters: chosen, page, size: params.size, facets };
}

/** `parseListParams` + `runList` for an endpoint or server page. */
export function listOf<T>(items: readonly T[], raw: Raw, spec: ListSpec<T>): ListResult<T> {
  return runList(items, parseListParams(raw, spec), spec);
}

/** Page numbers to show: first, last, current ± 1, with "…" where numbers are skipped. */
export function pageNumbers(current: number, pages: number): (number | "…")[] {
  const keep = new Set<number>();
  for (const n of [1, pages, current - 1, current, current + 1]) if (n >= 1 && n <= pages) keep.add(n);
  const out: (number | "…")[] = [];
  let last = 0;
  for (const n of [...keep].sort((a, b) => a - b)) {
    if (last && n - last > 1) out.push("…");
    out.push(n);
    last = n;
  }
  return out;
}

export const pageCount = (total: number, size: number) => Math.max(1, Math.ceil(total / size));

/** URL query string of a list state; defaults (page 1, default size, no filter) are left out. */
export function listQueryString(state: { q?: string; filters?: Record<string, string>; page?: number; size?: number }, defaults: { size: number }): string {
  const params = new URLSearchParams();
  if (state.q) params.set("q", state.q.slice(0, MAX_QUERY));
  for (const [key, value] of Object.entries(state.filters ?? {})) if (value && value !== "all") params.set(key, value);
  if (state.page && state.page > 1) params.set("page", String(state.page));
  if (state.size && state.size !== defaults.size) params.set("size", String(state.size));
  return params.toString();
}
