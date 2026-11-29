/**
 * Shown right away on navigation while the server renders the next page.
 * Each page folder re-exports it as its own `loading.tsx`: a loading boundary only shows (and is only prefetched)
 * for the segment being navigated to, so one boundary above the pages would leave the old page frozen until the new one is ready.
 */
export default function Loading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true">
      <div className="h-8 w-48 rounded-lg bg-muted" />
      <div className="space-y-3 rounded-2xl border bg-card p-5">
        <div className="h-5 w-32 rounded bg-muted" />
        <div className="h-4 w-full rounded bg-muted" />
        <div className="h-4 w-5/6 rounded bg-muted" />
        <div className="h-4 w-2/3 rounded bg-muted" />
      </div>
    </div>
  );
}
