"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock } from "lucide-react";
import { toast } from "sonner";
import { countWords } from "@exam-prep/core/src/modules/writing-speaking/domain/text";
import { s4Action } from "@/shared/api";
import { Button } from "@/shared/ui";
import { ConfirmDialog } from "@/shared/ui";
import { clock, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { ROAD_HREF, withRoadNode } from "@/entities/learning-road";
import { ChartView } from "@/features/writing-speaking";
import type { WritingTaking } from "@/features/writing-speaking";
import { HeaderTabs, WsHeader } from "@/features/writing-speaking";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";

const FLOOR: Record<number, number> = { 1: 75, 2: 125 };
type Save = { state: "idle" | "saving" | "saved" | "offline"; at?: string };
const localKey = (attemptId: string, task: number) => `ws-draft:${attemptId}:${task}`;

function readLocal(attemptId: string, task: number): { text: string; at: number } | null {
  try {
    const raw = localStorage.getItem(localKey(attemptId, task));
    return raw ? (JSON.parse(raw) as { text: string; at: number }) : null;
  } catch {
    return null;
  }
}
function writeLocal(attemptId: string, task: number, text: string) {
  try {
    localStorage.setItem(localKey(attemptId, task), JSON.stringify({ text, at: Date.now() }));
  } catch {}
}
const hm = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: DEFAULT_TIMEZONE });

export function WritingScreen({ data, locale, roadNode = null }: { data: WritingTaking; locale: Locale; roadNode?: string | null }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const attemptId = data.attempt.id;
  const whole = data.attempt.scope === "full";
  const totalSeconds = data.tasks.reduce((a, x) => a + x.prompt.minutes * 60, 0);
  const [task, setTask] = useState<number>(data.tasks[0].task);
  const [texts, setTexts] = useState<Record<number, string>>(() => Object.fromEntries(data.tasks.map((x) => [x.task, x.text])));
  const [elapsed, setElapsed] = useState(data.attempt.elapsedSeconds);
  const [save, setSave] = useState<Save>(() => {
    const at = data.tasks
      .map((x) => x.savedAt)
      .filter(Boolean)
      .sort()
      .pop();
    return at ? { state: "saved", at: at as string } : { state: "idle" };
  });
  const [dialog, setDialog] = useState<null | "empty" | "exit">(null);
  const [submitting, setSubmitting] = useState(false);
  const [shortAlert, setShortAlert] = useState<number | null>(null);
  const [split, setSplit] = useState(50);
  const dirty = useRef<Set<number>>(new Set());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const elapsedRef = useRef(elapsed);
  elapsedRef.current = elapsed;
  const textsRef = useRef(texts);
  textsRef.current = texts;
  const submittedRef = useRef(false);

  useEffect(() => {
    const restored: Record<number, string> = {};
    for (const x of data.tasks) {
      const local = readLocal(attemptId, x.task);
      const serverAt = x.savedAt ? Date.parse(x.savedAt) : 0;
      if (local && local.at > serverAt && local.text !== x.text) {
        restored[x.task] = local.text;
        dirty.current.add(x.task);
      }
    }
    if (Object.keys(restored).length) setTexts((s) => ({ ...s, ...restored }));
  }, [attemptId, data.tasks]);

  const flush = useCallback(async () => {
    if (!dirty.current.size || submittedRef.current) return;
    const tasks = [...dirty.current];
    setSave((s) => ({ ...s, state: "saving" }));
    try {
      let at = "";
      for (const k of tasks) {
        const sent = textsRef.current[k] ?? "";
        const res = await s4Action<{ savedAt: string }>("PUT", `/ielts/writing/attempts/${attemptId}/draft`, {
          task: k,
          text: sent,
          elapsedSeconds: elapsedRef.current,
        });
        if ((textsRef.current[k] ?? "") === sent) dirty.current.delete(k);
        at = res.savedAt;
      }
      setSave({ state: "saved", at });
    } catch {
      setSave((s) => ({ ...s, state: "offline" }));
    }
  }, [attemptId]);

  useEffect(() => {
    if (save.state !== "offline") return;
    const id = setInterval(() => void flush(), 10_000);
    return () => clearInterval(id);
  }, [save.state, flush]);

  const doSubmit = useCallback(async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setSubmitting(true);
    try {
      const res = await s4Action<{ xp: number }>("POST", `/ielts/writing/attempts/${attemptId}/submit`, {
        texts: Object.fromEntries(Object.entries(textsRef.current).map(([k, v]) => [k, v])),
        elapsedSeconds: elapsedRef.current,
      });
      for (const x of data.tasks) {
        try {
          localStorage.removeItem(localKey(attemptId, x.task));
        } catch {}
      }
      if (res.xp) toast.success(fill(tr("s4.xpGained"), { n: res.xp }));
      router.push(withRoadNode(`/ielts/feedback/writing/${attemptId}`, roadNode));
    } catch {
      submittedRef.current = false;
      setSubmitting(false);
      toast.error(tr("s4.submitFailed"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attemptId, data.tasks, router, roadNode]);

  useEffect(() => {
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, []);
  const remaining = totalSeconds - elapsed;
  useEffect(() => {
    if (whole && remaining <= 0 && !submittedRef.current) {
      toast(tr("s4.timesUp"));
      void doSubmit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [whole, remaining <= 0, doSubmit]);

  const onChange = (value: string) => {
    setTexts((s) => ({ ...s, [task]: value }));
    writeLocal(attemptId, task, value);
    dirty.current.add(task);
    setShortAlert(null);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 3000);
  };

  const submit = () => {
    const filled = data.tasks.filter((x) => countWords(texts[x.task] ?? "") > 0);
    const short = filled.find((x) => countWords(texts[x.task] ?? "") < FLOOR[x.task]);
    if (short || !filled.length) {
      const k = short?.task ?? task;
      setTask(k);
      setShortAlert(k);
      return;
    }
    if (whole && filled.length < data.tasks.length) return setDialog("empty");
    void doSubmit();
  };

  const current = data.tasks.find((x) => x.task === task)!;
  const p = current.prompt;
  const text = texts[task] ?? "";
  const n = useMemo(() => countWords(text), [text]);
  const emptyTask = data.tasks.find((x) => countWords(texts[x.task] ?? "") === 0)?.task ?? 2;
  const low = remaining <= 300;
  const over = remaining < 0;

  const dragging = useRef(false);
  useEffect(() => {
    const move = (e: PointerEvent) => {
      if (!dragging.current) return;
      setSplit(Math.min(70, Math.max(30, (e.clientX / window.innerWidth) * 100)));
    };
    const up = () => (dragging.current = false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col lg:h-screen">
      <WsHeader
        exit={{ label: roadNode ? tr("road.exit") : tr("s4.list"), onClick: () => setDialog("exit"), wide: Boolean(roadNode) }}
        title={tr("s4.write")}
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
          aria-label={tr("s4.timeLeft")}
          className={cn(
            "inline-flex items-center gap-1.5 text-base font-semibold tabular-nums sm:text-lg",
            (low || over) && "text-warning",
          )}
        >
          <Clock className="size-4" aria-hidden />
          {over ? `−${clock(-remaining)}` : clock(remaining)}
        </span>
        <Button size="form" className="h-11 rounded-full px-4 font-bold sm:px-5" disabled={submitting} onClick={submit}>
          {tr("s4.submit")}
        </Button>
      </WsHeader>

      <div className="flex flex-1 flex-col lg:min-h-0 lg:flex-row">
        <section
          aria-label={tr("s4.promptLabel")}
          className="overflow-y-auto border-b p-4 sm:p-6 lg:border-b-0"
          style={{ flexBasis: `${split}%` }}
        >
          <h2 className="text-lg font-bold">Writing Task {task}</h2>
          <p className="mt-1 text-sm font-medium text-muted-foreground">{fill(tr("s4.minLine"), { n: p.minWords, m: p.minutes })}</p>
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
          <p className="mt-3 text-sm text-muted-foreground">{fill(tr("s4.writeAtLeast"), { n: p.minWords })}</p>
          <p className="mt-4 rounded-xl bg-muted px-3 py-2.5 text-sm text-muted-foreground">{tr(task === 1 ? "s4.tip1" : "s4.tip2")}</p>
        </section>
        <div
          role="separator"
          aria-orientation="vertical"
          aria-label={tr("s4.resizePanes")}
          onPointerDown={() => (dragging.current = true)}
          className="hidden w-1.5 shrink-0 cursor-col-resize bg-border/60 transition-colors hover:bg-primary/40 lg:block"
        />
        <section aria-label={fill(tr("s4.essayLabel"), { n: task })} className="flex flex-1 flex-col gap-2 p-4 sm:p-6">
          <textarea
            key={task}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            onBlur={() => void flush()}
            placeholder={tr("s4.placeholder")}
            aria-label={fill(tr("s4.essayLabel"), { n: task })}
            spellCheck={false}
            className="min-h-[50vh] flex-1 resize-none rounded-2xl border bg-card p-4 text-[15px] leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/40 lg:min-h-0"
          />
          {over && !whole && (
            <p role="status" className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">
              {tr("s4.timeOver")}
            </p>
          )}
          {shortAlert === task && (
            <p role="alert" className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
              {fill(tr("s4.tooShort"), { n: FLOOR[task] })}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <span className="font-semibold tabular-nums">{fill(tr("s4.wordsOf"), { n, m: p.minWords })}</span>
            {n < p.minWords && <span className="text-warning">{tr("s4.underMin")}</span>}
            <span aria-live="polite" className={cn("text-muted-foreground", save.state === "offline" && "text-destructive")}>
              {save.state === "offline"
                ? tr("s4.offline")
                : save.state === "saving"
                  ? tr("s4.saving")
                  : save.at
                    ? fill(tr("s4.savedAt"), { t: hm(save.at) })
                    : ""}
            </span>
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={dialog === "empty"}
        onOpenChange={(o) => !o && setDialog(null)}
        title={tr("s4.submit")}
        heading={fill(tr("s4.emptyTask"), { n: emptyTask })}
        closeLabel={tr("s4.close")}
        cancelLabel={tr("s4.backToWriting")}
        confirmLabel={tr("s4.submitAnyway")}
        pending={submitting}
        onConfirm={() => {
          setDialog(null);
          void doSubmit();
        }}
      />
      <ConfirmDialog
        open={dialog === "exit"}
        onOpenChange={(o) => !o && setDialog(null)}
        title={tr("s4.exitTitle")}
        heading={tr("s4.exitBody")}
        body={tr("s4.exitHint")}
        closeLabel={tr("s4.close")}
        cancelLabel={tr("s4.stay")}
        confirmLabel={tr("s4.saveExit")}
        onConfirm={async () => {
          for (const x of data.tasks) dirty.current.add(x.task);
          await flush();
          router.push(roadNode ? ROAD_HREF : "/ielts/mock-tests?skill=writing");
        }}
      />
    </div>
  );
}
