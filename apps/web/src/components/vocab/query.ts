// URL helpers shared by the vocab server page and client components (no "use client": callable on both sides).

export type LibraryFilter = { q: string; cefr: string; topic: string };

function filterParams(f: LibraryFilter) {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.cefr) params.set("cefr", f.cefr);
  if (f.topic) params.set("topic", f.topic);
  return params;
}

/** Page URL of the library with a filter. */
export function libraryHref(f: LibraryFilter) {
  const query = filterParams(f).toString();
  return `/ielts/vocab${query ? `?${query}` : ""}`;
}

/** API path of one library page. */
export function libraryQuery(f: LibraryFilter, offset = 0) {
  const params = filterParams(f);
  if (offset) params.set("offset", String(offset));
  return `/ielts/vocab/library?${params}`;
}

/** Filter keys and batch size of the "Từ của tôi" list (here, not in the client view: the server page needs them too). */
export const MY_WORDS_FILTERS = ["source", "kind"];
export const MY_WORDS_PAGE = 30;
