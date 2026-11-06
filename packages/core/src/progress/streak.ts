export type StreakState = { current: number; longest: number; last_day: string | null };

/** Local calendar day (YYYY-MM-DD) of `date` in `timezone`. */
export function localDay(date: Date, timezone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

/** Days since the epoch for a YYYY-MM-DD string; differences are calendar-day counts. */
export function dayNumber(day: string): number {
  return Date.parse(`${day}T00:00:00Z`) / 86_400_000;
}

export function nextStreak(
  s: StreakState,
  now: Date,
  timezone: string,
): { current: number; longest: number; last_day: string } {
  const today = localDay(now, timezone);
  if (s.last_day === today) return { current: s.current, longest: s.longest, last_day: today };
  const consecutive = s.last_day !== null && dayNumber(today) - dayNumber(s.last_day) === 1;
  const current = consecutive ? s.current + 1 : 1;
  return { current, longest: Math.max(s.longest, current), last_day: today };
}
