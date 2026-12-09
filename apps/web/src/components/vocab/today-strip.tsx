"use client";

import Link from "next/link";
import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import { EditDialog } from "@/components/ui/edit-dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { SrsSettingsDialog } from "./srs-settings-dialog";
import type { Today } from "./types";

const iconButton =
  "flex size-9 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-muted hover:text-foreground max-md:size-11";

export function TodayStrip({ today, locale }: { today: Today; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [dialog, setDialog] = useState<"settings" | "help" | null>(null);
  const learnNew = today.due === 0 && today.fresh > 0;
  const mainClass =
    "inline-flex h-10 items-center justify-center rounded-2xl bg-primary px-4 text-sm font-bold text-primary-foreground hover:bg-primary/80 max-md:h-11 max-md:flex-1";

  return (
    <section className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border bg-card px-4 py-3 shadow-[0_4px_12px_rgba(47,45,51,0.06)] sm:px-5">
      <div className="flex min-w-0 items-baseline gap-2 max-md:w-full">
        <b className="text-base">{tr("vocab.today")}</b>
        <span className="text-xs text-muted-foreground">{fill(tr("vocab.todayHint"), { due: today.due, fresh: today.fresh })}</span>
      </div>
      <div className="flex items-center gap-2 max-md:w-full">
        {learnNew ? (
          <Link href="/ielts/vocab/review?kind=new" className={mainClass}>
            {fill(tr("vocab.learnNew"), { n: today.fresh })}
          </Link>
        ) : today.due > 0 ? (
          <Link href="/ielts/vocab/review?kind=review" className={mainClass}>
            {fill(tr("vocab.startReview"), { n: today.due })}
          </Link>
        ) : (
          <span aria-disabled className={cn(mainClass, "cursor-not-allowed opacity-50 hover:bg-primary")}>
            {fill(tr("vocab.startReview"), { n: 0 })}
          </span>
        )}
        <button type="button" className={iconButton} aria-label={tr("vocab.settings")} onClick={() => setDialog("settings")}>
          <SlidersHorizontal className="size-[18px]" aria-hidden />
        </button>
        <button type="button" className={cn(iconButton, "font-bold")} aria-label={tr("vocab.help")} onClick={() => setDialog("help")}>
          ?
        </button>
      </div>
      <SrsSettingsDialog open={dialog === "settings"} onOpenChange={(o) => setDialog(o ? "settings" : null)} locale={locale} />
      <EditDialog
        open={dialog === "help"}
        onOpenChange={(o) => setDialog(o ? "help" : null)}
        title={tr("vocab.help")}
        closeLabel={tr("vocab.close")}
      >
        <div className="flex flex-col gap-3 text-sm">
          <p>{tr("vocab.help1")}</p>
          <p>{tr("vocab.help2")}</p>
          <p>{tr("vocab.help3")}</p>
        </div>
      </EditDialog>
    </section>
  );
}
