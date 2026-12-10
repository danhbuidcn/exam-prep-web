import { ROAD_TOTAL_DAYS, dayOf, plainTitle } from "./days/index";

export type UpcomingStep = { day: number; title: string; minutes: number; kinds: string[] };

export function upcomingAfter(day: number, count = 3): UpcomingStep[] {
  const out: UpcomingStep[] = [];
  for (let d = day + 1; d <= ROAD_TOTAL_DAYS && out.length < count; d++) {
    const spec = dayOf(d);
    if (spec)
      out.push({
        day: d,
        title: plainTitle(spec.title_vi),
        minutes: spec.items.reduce((sum, i) => sum + i.minutes, 0),
        kinds: spec.items.map((i) => i.kind),
      });
  }
  return out;
}
