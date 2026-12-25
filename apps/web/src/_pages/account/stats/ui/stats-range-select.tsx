"use client";

import { useRouter } from "next/navigation";
import type { StatsRange } from "@exam-prep/core";
import { t, type Locale } from "@exam-prep/i18n";

const CLIENT_SAFE_STATS_RANGES: readonly StatsRange[] = ["week", "month", "3m", "6m", "all"];

export function StatsRangeSelect({ range, locale }: { range: StatsRange; locale: Locale }) {
  const router = useRouter();
  return (
    <select
      value={range}
      onChange={(e) => router.push(`/ielts/stats?range=${e.target.value}`)}
      aria-label={t(locale, "stats.title")}
      className="min-h-11 w-auto rounded-full border border-border bg-card px-4 text-sm font-medium"
      data-testid="stats-range"
    >
      {CLIENT_SAFE_STATS_RANGES.map((r) => (
        <option key={r} value={r}>
          {t(locale, `stats.range.${r}`)}
        </option>
      ))}
    </select>
  );
}
