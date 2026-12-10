"use client";

import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { toast } from "sonner";
import { ROAD_HREF } from "@/entities/learning-road";
import { Picker, PickerDialog, TAKE_COLUMN, TAKE_STAGE, TakeHeader } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import type { ReviewSession } from "../model/use-review-session";

export function ReviewFrame({
  review,
  stepCount,
  locale,
  roadNode,
  children,
}: {
  review: ReviewSession;
  stepCount: number;
  locale: Locale;
  roadNode: string | null;
  children: ReactNode;
}) {
  const tr = (key: string) => t(locale, key);
  const { done, total, mode, modeOpen, setModeOpen, changeMode, answered, finished } = review;
  const modeOptions: [string, string][] = (["recognition", "production", "mixed"] as const).map((m) => [m, tr(`vocab.mode.${m}`)]);
  return (
    <div className="flex min-h-screen flex-col">
      <TakeHeader
        exit={{
          label: roadNode ? tr("road.exit") : tr("vocab.s.exit"),
          href: roadNode ? ROAD_HREF : "/ielts/vocab",
          onClick: () => answered > 0 && !finished && toast(tr("vocab.s.savedProgress")),
        }}
        below={
          <div className="h-1 bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={Math.min(done, total)}>
            <div
              className="h-full bg-primary transition-[width] duration-300"
              style={{ width: total ? `${Math.min(100, (done / total) * 100)}%` : "0%" }}
            />
          </div>
        }
      >
        <Picker
          className="hidden w-40 sm:inline-flex"
          align="left"
          label={tr("vocab.set.mode")}
          value={mode}
          options={modeOptions}
          onChange={changeMode}
        />
        <button
          type="button"
          onClick={() => setModeOpen(true)}
          aria-label={tr("vocab.set.mode")}
          className="flex h-11 items-center gap-1 rounded-xl border bg-card px-3 text-sm font-semibold sm:hidden"
        >
          {tr(`vocab.mode.${mode}`)}
          <ChevronDown className="size-4 text-muted-foreground" aria-hidden />
        </button>
        <span className="flex-1" />
        <span className="text-sm tabular-nums text-muted-foreground">{stepCount ? `${Math.min(done + 1, total)}/${total}` : "0/0"}</span>
      </TakeHeader>
      <main className={TAKE_STAGE}>
        <div className={TAKE_COLUMN}>{children}</div>
      </main>
      <PickerDialog
        open={modeOpen}
        onOpenChange={setModeOpen}
        title={tr("vocab.set.mode")}
        closeLabel={tr("vocab.close")}
        options={modeOptions}
        value={mode}
        onChange={changeMode}
      />
    </div>
  );
}
