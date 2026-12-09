"use client";

import Link from "next/link";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { Ring } from "@/components/plan/shared";
import { EditDialog } from "@/components/ui/edit-dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import type { GroupList, VocabOverview } from "@/components/vocab/group-types";
import { SrsSettingsDialog } from "@/components/vocab/srs-settings-dialog";

const iconButton =
  "flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground max-md:size-11";
const mainButton =
  "inline-flex h-[52px] w-full items-center justify-center rounded-2xl bg-primary px-6 text-base font-bold text-primary-foreground shadow-card transition-[transform,box-shadow] duration-[var(--dur-fast)] ease-[var(--ease-pop)] hover:-translate-y-px hover:bg-primary/90 hover:shadow-lift active:translate-y-px motion-reduce:transition-none";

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

  const finished = reviewDone && groupDone;
  const next = list.next ? (locale === "vi" ? list.next.titleVi : list.next.titleEn) : null;
  const percent = overview.groups.total ? overview.groups.done / overview.groups.total : 0;
  const title = reviewCurrent
    ? fill(tr("grp.todayReview"), { n: overview.due })
    : groupCurrent
      ? tr("grp.todayLearn")
      : overview.todayDone.group
        ? tr("grp.todayAllDone")
        : tr("grp.todayLearnNone");
  const sub = reviewCurrent ? null : groupCurrent ? next : null;
  const action = reviewCurrent ? (
    <Link href="/ielts/vocab/review?kind=review" className={mainButton}>
      {tr("grp.startReview")}
    </Link>
  ) : groupCurrent && list.next ? (
    <Link href={`/ielts/vocab/group/${list.next.slug}`} className={mainButton}>
      {tr("grp.startGroup")}
    </Link>
  ) : null;

  return (
    <section
      className="flex flex-col gap-2 rounded-[var(--radius-hero)] bg-gradient-to-br from-primary/20 via-primary/10 to-card p-5 shadow-card sm:p-6"
      data-testid="today-block"
    >
      <div className="flex items-center gap-1">
        <p className="flex-1 text-xs font-medium text-muted-foreground">
          {tr("grp.today")} · {fill(tr("grp.todayCount"), { n: count, total })}
        </p>
        <button type="button" className={iconButton} aria-label={tr("vocab.settings")} onClick={() => setDialog("settings")}>
          <SlidersHorizontal className="size-[18px]" aria-hidden />
        </button>
        <button type="button" className={cn(iconButton, "font-bold")} aria-label={tr("grp.help")} onClick={() => setDialog("help")}>
          ?
        </button>
      </div>
      <div className="flex items-center gap-4">
        <Ring
          value={finished ? 1 : percent}
          size={72}
          done={finished}
          label={finished ? "✓" : `${Math.round(percent * 100)}%`}
          labelClassName="text-sm"
        />
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold leading-7 [overflow-wrap:anywhere]">{title}</h2>
          {sub && (
            <p className="text-muted-foreground [overflow-wrap:anywhere]">
              {sub}
              {list.next ? ` · ${fill(tr("grp.words"), { n: list.next.wordCount })}` : ""}
            </p>
          )}
        </div>
      </div>
      {action}
      <SrsSettingsDialog open={dialog === "settings"} onOpenChange={(o) => setDialog(o ? "settings" : null)} locale={locale} />
      <EditDialog
        open={dialog === "help"}
        onOpenChange={(o) => setDialog(o ? "help" : null)}
        title={tr("grp.help")}
        closeLabel={tr("vocab.close")}
      >
        <div className="flex flex-col gap-3 text-sm">
          <p>{tr("grp.help1")}</p>
          <p>{tr("grp.help2")}</p>
          <p>{tr("vocab.help1")}</p>
        </div>
      </EditDialog>
    </section>
  );
}
