"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Award, Flame, Loader2, Trophy } from "lucide-react";
import type { RoadDoneResult } from "@exam-prep/core";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { markRoadDoneAction } from "./actions";
import { stepName } from "./helpers";
import { DayFinish } from "./day-finish";
import { ROAD_HREF, ROAD_JUST_KEY, isDayNode } from "./road-node";
import type { RoadJust } from "./road-view";



/**
 * Shown on the result of a take screen opened from the road (`?from=road&node=…`): saves the item as done,
 * says where the learner stands ("Bước N · x/y mục", step done, goal of the day) and leads back to the road.
 */
export function RoadFinish(props: { node: string; locale: Locale; title: string; className?: string }) {
  return isDayNode(props.node) ? <DayFinish node={props.node} locale={props.locale} /> : <UnitFinish {...props} />;
}

function UnitFinish({ node, locale, title, className }: { node: string; locale: Locale; title: string; className?: string }) {
  const [state, setState] = useState<"saving" | "done" | "failed">("saving");
  const [result, setResult] = useState<RoadDoneResult | null>(null);
  const started = useRef(false);

  const save = () => {
    setState("saving");
    markRoadDoneAction(node).then((res) => {
      if (!res.ok) return setState("failed");
      setResult(res.result);
      setState("done");
      const info: RoadJust = {
        step: res.result.step,
        stepComplete: res.result.stepComplete,
        opened: res.result.opened,
        firstToday: res.result.firstToday,
        streak: res.result.streak,
        stepDone: res.result.stepDone,
        stepTotal: res.result.stepTotal,
        itemTitle: title,
      };
      try {
        sessionStorage.setItem(ROAD_JUST_KEY, JSON.stringify(info));
      } catch {
        // No storage: the road just shows no toast.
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

  const lines: { icon: React.ReactNode; text: string; tone: string }[] = [];
  if (result) {
    const step = stepName(locale, result.step);
    if (result.stepComplete) {
      lines.push({
        icon: <Trophy className="size-4" aria-hidden />,
        text: result.opened ? fill(t(locale, "road.finish.stepDoneOpen"), { step, next: stepName(locale, result.opened) }) : fill(t(locale, "road.finish.stepDone"), { step }),
        tone: "bg-amber-500/18 text-warning",
      });
    } else {
      lines.push({ icon: <Award className="size-4" aria-hidden />, text: fill(t(locale, "road.finish.stepProgress"), { step, x: result.stepDone, y: result.stepTotal }), tone: "bg-muted" });
    }
    if (result.firstToday) lines.push({ icon: <Flame className="size-4 text-amber-500" aria-hidden />, text: fill(t(locale, "road.finish.goal"), { n: result.streak }), tone: "bg-success/12 text-success" });
  }

  return (
    <div className={cn("flex flex-col items-center gap-3 text-center", className)} data-testid="road-finish" aria-live="polite">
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
      {lines.map((line) => (
        <p key={line.text} className={cn("inline-flex items-center gap-2 rounded-2xl px-4 py-1.5 text-sm font-semibold", line.tone)}>
          {line.icon}
          {line.text}
        </p>
      ))}
      <Link href={ROAD_HREF} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-bold text-primary-foreground hover:bg-primary/85" data-testid="road-back">
        {t(locale, "road.finish.back")}
      </Link>
    </div>
  );
}
