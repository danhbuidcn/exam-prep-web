"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, SlidersHorizontal } from "lucide-react";
import { EditDialog } from "@/components/ui/edit-dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import type { GroupList, VocabOverview } from "./group-types";
import { SrsSettingsDialog } from "./srs-settings-dialog";

const iconButton = "flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground max-md:size-11";
const mainButton = "inline-flex h-10 shrink-0 items-center justify-center rounded-2xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/80 max-md:h-11";

/**
 * "Hôm nay" block: review the due words (only when some are due or it was done today), then learn the next group.
 * Only the current task has the main button. "Nothing due" is not a task, so it is not listed or counted.
 */
export function TodayBlock({ list, overview, locale }: { list: GroupList; overview: VocabOverview; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [dialog, setDialog] = useState<"settings" | "help" | null>(null);
  const showReview = overview.due > 0 || overview.todayDone.review;
  const reviewDone = !showReview || overview.todayDone.review;
  const groupDone = overview.todayDone.group || !list.next;
  const count = Number(overview.todayDone.review) + Number(overview.todayDone.group);
  const total = Number(showReview) + 1;
  const reviewCurrent = !reviewDone;
  const groupCurrent = reviewDone && !groupDone;

  const row = (n: number, done: boolean, current: boolean, title: string, sub: string | null, action: React.ReactNode) => (
    <li className={cn("flex flex-wrap items-center gap-3 rounded-2xl border px-3 py-2.5 max-md:flex-col max-md:items-stretch", current ? "border-primary/40 bg-primary/5" : "bg-card")}>
      <span className="flex min-w-0 flex-1 items-center gap-3">
        <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold", done ? "bg-success text-white" : current ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground")}>
          {done ? <Check className="size-4" aria-hidden /> : n}
        </span>
        <span className="min-w-0">
          <b className="block truncate">{title}</b>
          {sub && <span className="block truncate text-xs text-muted-foreground">{sub}</span>}
        </span>
      </span>
      {action}
    </li>
  );

  return (
    <section className="flex flex-col gap-3 rounded-[20px] border bg-card px-4 py-3.5 shadow-[0_4px_12px_rgba(47,45,51,0.06)] sm:px-5" data-testid="today-block">
      <div className="flex items-center gap-2">
        <b className="text-base">{tr("grp.today")}</b>
        <span className="text-xs text-muted-foreground">{fill(tr("grp.todayCount"), { n: count, total })}</span>
        <span className="flex-1" />
        <button type="button" className={iconButton} aria-label={tr("vocab.settings")} onClick={() => setDialog("settings")}>
          <SlidersHorizontal className="size-[18px]" aria-hidden />
        </button>
        <button type="button" className={cn(iconButton, "font-bold")} aria-label={tr("grp.help")} onClick={() => setDialog("help")}>?</button>
      </div>
      <ol className="flex flex-col gap-2">
        {showReview &&
          row(
            1,
            overview.todayDone.review,
            reviewCurrent,
            fill(tr("grp.todayReview"), { n: overview.due }),
            null,
            reviewCurrent ? <Link href="/ielts/vocab/review?kind=review" className={mainButton}>{tr("grp.startReview")}</Link> : null,
          )}
        {row(
          total,
          overview.todayDone.group,
          groupCurrent,
          list.next ? tr("grp.todayLearn") : tr("grp.todayLearnNone"),
          list.next ? (locale === "vi" ? list.next.titleVi : list.next.titleEn) : null,
          groupCurrent && list.next ? <Link href={`/ielts/vocab/group/${list.next.slug}`} className={mainButton}>{tr("grp.startGroup")}</Link> : null,
        )}
      </ol>
      <SrsSettingsDialog open={dialog === "settings"} onOpenChange={(o) => setDialog(o ? "settings" : null)} locale={locale} />
      <EditDialog open={dialog === "help"} onOpenChange={(o) => setDialog(o ? "help" : null)} title={tr("grp.help")} closeLabel={tr("vocab.close")}>
        <div className="flex flex-col gap-3 text-sm">
          <p>{tr("grp.help1")}</p>
          <p>{tr("grp.help2")}</p>
          <p>{tr("vocab.help1")}</p>
        </div>
      </EditDialog>
    </section>
  );
}
