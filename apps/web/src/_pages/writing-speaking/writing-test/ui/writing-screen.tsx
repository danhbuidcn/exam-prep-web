"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { countWords } from "@exam-prep/core/src/modules/writing-speaking/domain/text";
import { Button } from "@/shared/ui";
import { ConfirmDialog } from "@/shared/ui";
import { clock, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { ROAD_HREF } from "@/entities/learning-road";
import { ChartView } from "@/features/writing-speaking";
import { FLOOR, useWritingDraft } from "../model/use-writing-draft";
import { useSplitDrag } from "../model/use-split-drag";
import type { WritingTaking } from "@/features/writing-speaking";
import { HeaderTabs, WsHeader } from "@/features/writing-speaking";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";

const hm = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: DEFAULT_TIMEZONE });

export function WritingScreen({ data, locale, roadNode = null }: { data: WritingTaking; locale: Locale; roadNode?: string | null }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const {
    task,
    setTask,
    texts,
    save,
    dialog,
    setDialog,
    submitting,
    shortAlert,
    remaining,
    whole,
    onChange,
    submit,
    doSubmit,
    flush,
    saveAll,
  } = useWritingDraft(data, locale, roadNode);
  const { split, dragging } = useSplitDrag();
  const current = data.tasks.find((x) => x.task === task)!;
  const p = current.prompt;
  const text = texts[task] ?? "";
  const n = useMemo(() => countWords(text), [text]);
  const emptyTask = data.tasks.find((x) => countWords(texts[x.task] ?? "") === 0)?.task ?? 2;
  const low = remaining <= 300;
  const over = remaining < 0;

  return (
    <div className="flex min-h-screen flex-col lg:h-screen">
      <WsHeader
        exit={{ label: roadNode ? tr("road.exit") : tr("writingSpeaking.list"), onClick: () => setDialog("exit"), wide: Boolean(roadNode) }}
        title={tr("writingSpeaking.write")}
      >
        {whole && (
          <HeaderTabs
            label="Task"
            items={data.tasks.map((x) => ({
              key: String(x.task),
              label: `Task ${x.task}`,
              active: x.task === task,
              onClick: () => setTask(x.task),
            }))}
          />
        )}
        <span
          role="timer"
          aria-label={tr("writingSpeaking.timeLeft")}
          className={cn(
            "inline-flex items-center gap-1.5 text-base font-semibold tabular-nums sm:text-lg",
            (low || over) && "text-warning",
          )}
        >
          <Clock className="size-4" aria-hidden />
          {over ? `−${clock(-remaining)}` : clock(remaining)}
        </span>
        <Button size="form" className="h-11 rounded-full px-4 font-bold sm:px-5" disabled={submitting} onClick={submit}>
          {tr("writingSpeaking.submit")}
        </Button>
      </WsHeader>

      <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        <section
          aria-label={tr("writingSpeaking.promptLabel")}
          className="overflow-y-auto border-b p-4 sm:p-6 lg:border-b-0"
          style={{ flexBasis: `${split}%` }}
        >
          <h2 className="text-lg font-bold">Writing Task {task}</h2>
          <p className="mt-1 text-sm font-medium text-muted-foreground">
            {fill(tr("writingSpeaking.minLine"), { n: p.minWords, m: p.minutes })}
          </p>
          <div className="mt-4 space-y-3 text-[15px] leading-relaxed">
            {p.text.split("\n\n").map((para, i) => (
              <p key={i} className="whitespace-pre-line">
                {para}
              </p>
            ))}
          </div>
          {p.chart && <ChartView chart={p.chart} />}
          {p.imagePath && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={p.imagePath} alt={p.imageAlt ?? ""} className="my-4 w-full rounded-2xl border bg-white" />
          )}
          <p className="mt-3 text-sm text-muted-foreground">{fill(tr("writingSpeaking.writeAtLeast"), { n: p.minWords })}</p>
          <p className="mt-4 rounded-xl bg-muted px-3 py-2.5 text-sm text-muted-foreground">
            {tr(task === 1 ? "writingSpeaking.tip1" : "writingSpeaking.tip2")}
          </p>
        </section>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={tr("writingSpeaking.resizePanes")}
          onPointerDown={() => (dragging.current = true)}
          className="hidden w-1.5 shrink-0 cursor-col-resize bg-border/60 transition-colors hover:bg-primary/40 lg:block"
        />
        <section aria-label={fill(tr("writingSpeaking.essayLabel"), { n: task })} className="flex flex-1 flex-col gap-2 p-4 sm:p-6">
          <textarea
            key={task}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => void flush()}
            placeholder={tr("writingSpeaking.placeholder")}
            aria-label={fill(tr("writingSpeaking.essayLabel"), { n: task })}
            spellCheck={false}
            className="min-h-[50vh] flex-1 resize-none rounded-2xl border bg-card p-4 text-[15px] leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/40 lg:min-h-0"
          />
          {over && !whole && (
            <p role="status" className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">
              {tr("writingSpeaking.timeOver")}
            </p>
          )}
          {shortAlert === task && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {fill(tr("writingSpeaking.tooShort"), { n: FLOOR[task] })}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="font-semibold tabular-nums">{fill(tr("writingSpeaking.wordsOf"), { n, m: p.minWords })}</span>
            {n < p.minWords && <span className="text-warning">{tr("writingSpeaking.underMin")}</span>}
            <span aria-live="polite" className={cn("text-muted-foreground", save.state === "offline" && "text-destructive")}>
              {save.state === "offline"
                ? tr("writingSpeaking.offline")
                : save.state === "saving"
                  ? tr("writingSpeaking.saving")
                  : save.at
                    ? fill(tr("writingSpeaking.savedAt"), { t: hm(save.at) })
                    : ""}
            </span>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={dialog === "empty"}
        onOpenChange={(o) => !o && setDialog(null)}
        title={tr("writingSpeaking.submit")}
        heading={fill(tr("writingSpeaking.emptyTask"), { n: emptyTask })}
        closeLabel={tr("writingSpeaking.close")}
        cancelLabel={tr("writingSpeaking.backToWriting")}
        confirmLabel={tr("writingSpeaking.submitAnyway")}
        pending={submitting}
        onConfirm={() => {
          setDialog(null);
          void doSubmit();
        }}
      />
      <ConfirmDialog
        open={dialog === "exit"}
        onOpenChange={(o) => !o && setDialog(null)}
        title={tr("writingSpeaking.exitTitle")}
        heading={tr("writingSpeaking.exitBody")}
        body={tr("writingSpeaking.exitHint")}
        closeLabel={tr("writingSpeaking.close")}
        cancelLabel={tr("writingSpeaking.stay")}
        confirmLabel={tr("writingSpeaking.saveExit")}
        onConfirm={async () => {
          await saveAll();
          router.push(roadNode ? ROAD_HREF : "/ielts/mock-tests?skill=writing");
        }}
      />
    </div>
  );
}
