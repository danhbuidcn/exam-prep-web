export type LibraryFilter = { q: string; cefr: string; topic: string };

function filterParams(f: LibraryFilter) {
  const params = new URLSearchParams();
  if (f.q) params.set("q", f.q);
  if (f.cefr) params.set("cefr", f.cefr);
  if (f.topic) params.set("topic", f.topic);
  return params;
}

export function libraryHref(f: LibraryFilter) {
  const query = filterParams(f).toString();
  return `/ielts/vocab${query ? `?${query}` : ""}`;
}

export function libraryQuery(f: LibraryFilter, offset = 0) {
  const params = filterParams(f);
  if (offset) params.set("offset", String(offset));
  return `/ielts/vocab/library?${params}`;
}

export const MY_WORDS_FILTERS = ["source", "kind"];
export const MY_WORDS_PAGE = 30;
