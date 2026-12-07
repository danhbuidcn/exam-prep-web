import { StateSkeleton } from "@/components/ui/state-card";

/**
 * Shown right away on navigation while the server renders the next page.
 * Each page folder re-exports it as its own `loading.tsx`: a loading boundary only shows (and is only prefetched)
 * for the segment being navigated to, so one boundary above the pages would leave the old page frozen until the new one is ready.
 */
export default function Loading() {
  return (
    <div className="space-y-6" aria-busy="true" role="status">
      <div className="h-8 w-48 rounded-lg bg-muted motion-safe:animate-pulse" />
      <div className="rounded-[20px] border bg-card p-5 shadow-(--elev-card)">
        <StateSkeleton />
      </div>
    </div>
  );
}
