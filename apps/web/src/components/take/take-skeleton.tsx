/** Placeholder shaped like a test screen: shown by the route's loading state and while the test body is read from the browser copy. */
export function TakeSkeleton() {
  return (
    <div className="flex min-h-screen flex-col" aria-busy="true">
      <div className="flex h-14 items-center gap-3 border-b px-3 sm:px-6">
        <div className="h-8 w-24 animate-pulse rounded-full bg-muted" />
        <div className="h-9 w-28 animate-pulse rounded-full bg-muted" />
        <div className="ml-auto h-8 w-20 animate-pulse rounded-full bg-muted" />
      </div>
      <div className="grid animate-pulse gap-8 px-3 pt-6 sm:px-6 lg:grid-cols-2">
        <div className="h-64 rounded-2xl border bg-card" />
        <div className="space-y-4">
          {[0, 1, 2].map((i) => <div key={i} className="h-28 rounded-2xl border bg-card" />)}
        </div>
      </div>
    </div>
  );
}
