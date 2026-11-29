"use client";

// "Thêm" kind of the long-list standard: the server renders the first batch from the URL; "Xem thêm N" fetches the next batch by offset.
import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";

/** Items shown so far. Server data that arrives (new search or filter) starts again from its first batch. */
export function useLoadMore<T>(initial: readonly T[], fetchMore: (offset: number) => Promise<T[]>) {
  const [items, setItems] = useState<T[]>([...initial]);
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setItems([...initial]);
    setFailed(false);
  }, [initial]);
  const more = useCallback(async () => {
    setPending(true);
    setFailed(false);
    try {
      const next = await fetchMore(items.length);
      setItems((cur) => [...cur, ...next]);
    } catch {
      setFailed(true);
    } finally {
      setPending(false);
    }
  }, [fetchMore, items.length]);
  return { items, pending, failed, more };
}

export function LoadMoreFooter({
  shown, total, batch, pending, failed, onMore, locale,
}: { shown: number; total: number; batch: number; pending: boolean; failed: boolean; onMore: () => void; locale: Locale }) {
  if (total <= batch) return null;
  const left = total - shown;
  return (
    <div className="flex flex-col items-center gap-2" data-testid="list-more">
      <span className="text-sm text-muted-foreground">{fill(t(locale, "list.shown"), { a: shown.toLocaleString(locale), b: total.toLocaleString(locale) })}</span>
      {left > 0 && (
        <button
          type="button"
          disabled={pending}
          onClick={onMore}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border bg-card px-8 text-sm font-medium hover:bg-muted disabled:opacity-60 max-md:w-full"
        >
          {failed && <RefreshCw className="size-4" aria-hidden />}
          {failed ? t(locale, "list.retry") : fill(t(locale, "list.more"), { n: Math.min(batch, left) })}
        </button>
      )}
      {failed && <span role="alert" className="text-sm text-destructive">{t(locale, "list.moreError")}</span>}
    </div>
  );
}
