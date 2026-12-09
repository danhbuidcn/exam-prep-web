import { StateSkeleton } from "./state-card";

export function PageLoading() {
  return (
    <div className="space-y-6" aria-busy="true" role="status">
      <div className="h-8 w-48 rounded-lg bg-muted motion-safe:animate-pulse" />
      <div className="rounded-[20px] border bg-card p-5 shadow-(--elev-card)">
        <StateSkeleton />
      </div>
    </div>
  );
}
