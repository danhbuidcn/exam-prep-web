"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Flame, Loader2 } from "lucide-react";
import type { DayDoneResult } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { markDayDoneAction } from "./actions";
import { ROAD_DAY_JUST_KEY, ROAD_HREF, type DayJust } from "./road-node";

/** Result of a take screen opened from "Hôm nay" (`?from=road&node=d{day}i{n}`): saves the item and leads back. */
export function DayFinish({ node, locale }: { node: string; locale: Locale }) {
  const [state, setState] = useState<"saving" | "done" | "failed">("saving");
  const [result, setResult] = useState<DayDoneResult | null>(null);
  const started = useRef(false);

  const save = () => {
    setState("saving");
    markDayDoneAction(node).then((res) => {
      if (!res.ok) return setState("failed");
      setResult(res.result);
      setState("done");
      try {
        const note: DayJust = { day: res.result.day, key: res.result.key, allDone: res.result.allDone };
        sessionStorage.setItem(ROAD_DAY_JUST_KEY, JSON.stringify(note));
      } catch {
        /* the map just shows no toast */
      }
    });
  };

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    save();
    // Saves once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const line = result ? fill(t(locale, result.allDone ? "day.finish.all" : result.reached ? "day.finish.reached" : "day.finish.saved"), { n: result.streak }) : null;
  return (
    <div className="flex flex-col items-center gap-3 text-center" data-testid="road-finish" aria-live="polite">
      {state === "saving" && (
        <p className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden />
          {t(locale, "road.finish.saving")}
        </p>
      )}
      {state === "failed" && (
        <button type="button" onClick={save} className="min-h-11 rounded-full border px-4 text-sm font-medium text-destructive hover:bg-muted">
          {t(locale, "road.finish.failed")}
        </button>
      )}
      {line && (
        <p className="inline-flex items-center gap-2 rounded-2xl bg-success/12 px-4 py-1.5 text-sm font-semibold text-success">
          <Flame className="size-4" aria-hidden />
          {line}
        </p>
      )}
      <Link href={ROAD_HREF} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground hover:bg-primary/85" data-testid="road-back">
        {t(locale, "day.finish.back")}
      </Link>
    </div>
  );
}
