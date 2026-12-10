"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { MapDay, RoadMapData } from "@exam-prep/core";
import { ROAD_DAY_JUST_KEY, type DayJust } from "@/entities/learning-road";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";

function readJustOnce(): DayJust | null {
  try {
    const raw = sessionStorage.getItem(ROAD_DAY_JUST_KEY);
    if (!raw) return null;
    sessionStorage.removeItem(ROAD_DAY_JUST_KEY);
    return JSON.parse(raw) as DayJust;
  } catch {
    return null;
  }
}

export function useDayJust(map: RoadMapData, currentDays: MapDay[] | undefined, locale: Locale) {
  const [just, setJust] = useState<DayJust | null>(null);
  useEffect(() => {
    const info = readJustOnce();
    if (!info) return;
    setJust(info);
    const day = currentDays?.find((d) => d.day === info.day);
    const item = day?.items.find((i) => i.key === info.key);
    if (info.allDone)
      toast(fill(t(locale, "map.toastDay"), { d: info.day }), { description: fill(t(locale, "map.toastDayBody"), { n: map.current }) });
    else if (day && item)
      toast(fill(t(locale, "map.toastItem"), { item: item.title }), {
        description: fill(t(locale, "map.toastItemBody"), { d: info.day, x: day.done, y: day.items.length }),
      });
    setTimeout(() => setJust(null), 2600);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return just;
}
