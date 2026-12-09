"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronDown, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { RoadFinish } from "@/components/road/road-finish";
import { ROAD_HREF } from "@/components/road/road-node";
import { TakeHeader } from "@/components/take/take-header";
import { TAKE_COLUMN, TAKE_STAGE } from "@/components/take/stage";
import { Button } from "@/components/ui/button";
import { s3Action } from "@/shared/api";
import { Chip, EmptyCard, ListenButtons } from "@/components/vocab/parts";
import { KeywordText } from "@/components/vocab/mark";
import { withBold } from "@/components/vocab/my-words";
import { Picker, PickerDialog } from "@/components/ui/picker";
import type { SessionStep, SrsSettings } from "@/components/vocab/types";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { KbdHint } from "@/components/ui/kbd-hint";

type Rating = "again" | "hard" | "good" | "easy";
type Feedback = { ok: boolean; hint?: boolean; nextDays?: number; msg?: string; later?: boolean; comesBack?: boolean };

function advanceQueue<T extends { key: string }>(queue: T[], correct: boolean, requeued: Set<string>): T[] {
  const [head, ...rest] = queue;
  if (!head) return [];
  if (!correct && !requeued.has(head.key)) {
    requeued.add(head.key);
    return [...rest, head];
  }
  return rest;
}

function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[‘’ʼ`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[\s.!?,;:]+$/, "");
}
const typedOk = (given: string, word: string, variants: string[]) => [word, ...variants].some((w) => normalize(w) === normalize(given));
const RATINGS: Rating[] = ["again", "hard", "good", "easy"];
const isTyping = (el: EventTarget | null) => el instanceof HTMLElement && (el.tagName === "INPUT" || el.tagName === "TEXTAREA");

export function Session({
  session,
  locale,
  roadNode = null,
}: {
  session: { sessionId: string; settings: SrsSettings; steps: SessionStep[] };
  locale: Locale;
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const { steps, sessionId } = session;
  const [queue, setQueue] = useState(steps);
  const requeued = useRef(new Set<string>());
  const [done, setDone] = useState(0);
  const [mode, setMode] = useState(session.settings.mode);
  const [modeOpen, setModeOpen] = useState(false);
  const pool = useRef<SessionStep[]>([]);
  const [flipped, setFlipped] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [hint, setHint] = useState(0);
  const [typed, setTyped] = useState("");
  const [sentence, setSentence] = useState("");
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [pending, setPending] = useState(false);
  const firstTry = useRef(new Map<string, boolean>());
  const [answered, setAnswered] = useState(0);
  const [xp, setXp] = useState<number | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const step = queue[0];
  const total = done + queue.length;
  const finished = steps.length > 0 && !step;
  const retry = step ? requeued.current.has(step.key) : false;

  useEffect(() => {
    if (feedback) nextRef.current?.focus({ preventScroll: true });
  }, [feedback]);

  useEffect(() => {
    if (!finished) return;
    s3Action<{ xp: number }>("POST", `/ielts/vocab/sessions/${sessionId}/finish`, undefined, "/ielts/vocab")
      .then((r) => setXp(r.xp))
      .catch(() => setXp(0));
  }, [finished, sessionId]);

  const answer = useCallback(
    async (rating: Rating, opts: { correct: boolean; usedHint?: boolean; msg?: string }) => {
      if (!step || !step.direction || step.exercise === "intro") return;
      if (!firstTry.current.has(step.key)) firstTry.current.set(step.key, opts.correct);
      setAnswered((n) => n + 1);
      setPending(true);
      let nextDays: number | undefined;
      try {
        const res = await s3Action<{ nextDays: number }>("POST", "/ielts/vocab/answers", {
          userWordId: step.userWordId,
          direction: step.direction,
          rating,
          exercise: step.exercise,
          usedHint: Boolean(opts.usedHint),
          correct: opts.correct,
          sessionId,
        });
        nextDays = res.nextDays;
      } catch {
        toast.error(tr("vocab.failed"));
      } finally {
        setPending(false);
      }
      setFeedback({
        ok: opts.correct,
        hint: opts.correct && opts.usedHint,
        nextDays,
        msg: opts.msg,
        comesBack: !opts.correct && !requeued.current.has(step.key),
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [step, sessionId],
  );

  const next = useCallback(() => {
    if (!step) return;
    const correct = step.exercise === "intro" || !feedback || feedback.ok || Boolean(feedback.later);
    setQueue(advanceQueue(queue, correct, requeued.current));
    setDone((n) => n + 1);
    setFlipped(false);
    setPicked(null);
    setHint(0);
    setTyped("");
    setSentence("");
    setFeedback(null);
  }, [step, feedback, queue]);

  const pick = useCallback(
    (i: number) => {
      if (!step?.choices || feedback || pending) return;
      setPicked(i);
      const ok = i === step.answer;
      void answer(ok ? "good" : "again", { correct: ok });
    },
    [step, feedback, pending, answer],
  );

  const checkTyping = () => {
    if (!step || feedback || pending || !typed.trim()) return;
    const ok = typedOk(typed, step.word.text, step.word.variants);
    void answer(ok ? "good" : "again", { correct: ok, usedHint: hint > 0 });
  };

  const checkSentence = async () => {
    if (!step || feedback || pending) return;
    if (!sentence.trim()) return toast(tr("vocab.s.writeFirst"));
    setPending(true);
    let res: { status: string; rating?: Rating; noteVi?: string } = { status: "error" };
    try {
      res = await s3Action("POST", "/ielts/vocab/sentence", { word: step.word.text, sentence: sentence.trim().slice(0, 300) });
    } catch {}
    setPending(false);
    if (res.status === "done" && res.rating) return answer(res.rating, { correct: res.rating !== "again", msg: res.noteVi });
    setFeedback({ ok: true, later: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!step || modeOpen || e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.key === "Enter" && (feedback || step.exercise === "intro") && !(isTyping(e.target) && !feedback)) {
        if (e.target instanceof HTMLButtonElement) return;
        e.preventDefault();
        next();
        return;
      }
      if (isTyping(e.target)) return;
      if (step.exercise === "flip" && !flipped && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        setFlipped(true);
        return;
      }
      const n = Number(e.key);
      if (n >= 1 && n <= 4 && !feedback) {
        if (step.exercise === "choice") pick(n - 1);
        if (step.exercise === "flip" && flipped && !pending) void answer(RATINGS[n - 1], { correct: n > 1 });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, feedback, flipped, pending, modeOpen, next, pick, answer]);

  const changeMode = (m: string) => {
    const nextMode = m as SrsSettings["mode"];
    if (nextMode === mode) return;
    const fits = (c: SessionStep) => c.exercise === "intro" || nextMode === "mixed" || c.direction === nextMode;
    const order = new Map(steps.map((c, i) => [c.key, i]));
    const rest = [...queue.slice(1), ...pool.current];
    const keep = rest.filter(fits).sort((a, b) => (order.get(a.key) ?? 0) - (order.get(b.key) ?? 0));
    pool.current = rest.filter((c) => !fits(c));
    setQueue(queue.length ? [queue[0], ...keep] : keep);
    setMode(nextMode);
    const exercises = session.settings.exercises.filter((e) => nextMode !== "recognition" || e === "flip" || e === "choice");
    s3Action(
      "PUT",
      "/ielts/vocab/settings",
      { mode: nextMode, batch: session.settings.batch, exercises: exercises.length ? exercises : ["flip", "choice"] },
      "/ielts/vocab",
    ).catch(() => toast.error(tr("vocab.failed")));
  };
  const modeOptions: [string, string][] = (["recognition", "production", "mixed"] as const).map((m) => [m, tr(`vocab.mode.${m}`)]);

  const header = (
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
      <span className="text-sm tabular-nums text-muted-foreground">{steps.length ? `${Math.min(done + 1, total)}/${total}` : "0/0"}</span>
    </TakeHeader>
  );

  const frame = (children: React.ReactNode) => (
    <div className="flex min-h-screen flex-col">
      {header}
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

  if (!steps.length) {
    return frame(
      <EmptyCard text={tr("vocab.s.empty")}>
        <Link
          href={roadNode ? ROAD_HREF : "/ielts/vocab"}
          className="inline-flex h-12 items-center rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground"
        >
          {roadNode ? tr("road.exit") : tr("vocab.s.home")}
        </Link>
      </EmptyCard>,
    );
  }

  if (finished) {
    const learned = new Set(steps.filter((s) => s.isNew).map((s) => s.userWordId)).size;
    const reviewed = new Set(steps.filter((s) => !s.isNew).map((s) => s.userWordId)).size;
    const tries = [...firstTry.current.values()];
    const accuracy = tries.length ? Math.round((tries.filter(Boolean).length / tries.length) * 100) : 0;
    const stats: [string | number, string][] = [
      [learned, "vocab.s.statNew"],
      [reviewed, "vocab.s.statReviewed"],
      [`${accuracy}%`, "vocab.s.statAccuracy"],
    ];
    return frame(
      <section className="flex flex-col gap-4 rounded-[20px] border bg-card px-4 py-7 text-center sm:px-6">
        <h2 className="text-[22px] font-bold">{tr("vocab.s.done")}</h2>
        <p>{fill(tr("vocab.s.summary"), { r: reviewed, n: learned })}</p>
        {answered > 0 && <p className="text-[22px] font-bold text-primary-text">{fill(tr("vocab.s.xp"), { n: xp ?? 25 })}</p>}
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          {stats.map(([value, key]) => (
            <div key={key} className="flex flex-col items-center rounded-xl bg-secondary p-3">
              <b className="text-lg tabular-nums sm:text-[22px]">{value}</b>
              <span className="text-xs text-muted-foreground">{tr(key)}</span>
            </div>
          ))}
        </div>
        {roadNode ? (
          <RoadFinish node={roadNode} locale={locale} title={tr("vocab.title")} className="border-t pt-4" />
        ) : (
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href="/ielts/vocab"
              className="inline-flex h-12 items-center rounded-2xl border border-input bg-card px-5 text-sm font-medium hover:bg-muted"
            >
              {tr("vocab.s.home")}
            </Link>
            <Link
              href="/ielts/vocab/review?kind=review"
              prefetch={false}
              className="inline-flex h-12 items-center rounded-2xl bg-primary px-5 text-sm font-bold text-primary-foreground"
            >
              {tr("vocab.s.redo")}
            </Link>
          </div>
        )}
      </section>,
    );
  }

  const w = step.word;
  const meta = [w.pos, w.ipaUs ? `/${w.ipaUs.replace(/^\/|\/$/g, "")}/` : null].filter(Boolean).join(" · ");
  const label =
    step.exercise === "intro"
      ? tr("vocab.ex.intro")
      : [tr(`vocab.ex.${step.exercise}`), tr(`vocab.mode.${step.direction}`), retry ? tr("vocab.s.retry") : null]
          .filter(Boolean)
          .join(" · ");
  const big = "text-[26px] font-bold leading-[34px] break-words";
  const btn = "h-11 rounded-2xl px-4";

  let body: React.ReactNode = null;
  if (step.exercise === "intro") {
    body = (
      <>
        <div className="flex flex-wrap items-center gap-2">
          <p className={big}>{w.text}</p>
          {w.cefr && <Chip>{w.cefr}</Chip>}
        </div>
        {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
        <ListenButtons text={w.text} locale={locale} />
        {w.meaningVi && <p className="font-medium text-primary-text">{w.meaningVi}</p>}
        {w.definitionEn && <p>{w.definitionEn}</p>}
        {w.exampleEn && <p className="italic text-muted-foreground">{w.exampleEn}</p>}
        <div className="flex justify-end">
          <Button ref={nextRef} autoFocus size="form" className="rounded-2xl font-bold" onClick={next}>
            {tr("vocab.s.next")}
            <KbdHint keys="Enter" />
          </Button>
        </div>
      </>
    );
  } else if (step.exercise === "flip") {
    const recognition = step.direction === "recognition";
    body = (
      <>
        {recognition ? (
          <>
            <p className={big}>{w.text}</p>
            {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
          </>
        ) : (
          <>
            <p className="text-[17px] font-medium leading-[26px]">{w.meaningVi}</p>
            {w.definitionEn && <p className="text-sm text-muted-foreground">{w.definitionEn}</p>}
          </>
        )}
        {!flipped ? (
          <div className="flex justify-end">
            <Button size="form" className="rounded-2xl font-bold" onClick={() => setFlipped(true)}>
              {tr("vocab.s.flip")}
            </Button>
          </div>
        ) : (
          <>
            <div className="flex flex-col gap-2 border-t pt-3">
              {recognition ? (
                <>
                  <p className="font-medium text-primary-text">{w.meaningVi}</p>
                  {w.definitionEn && <p>{w.definitionEn}</p>}
                </>
              ) : (
                <>
                  <p className={big}>{w.text}</p>
                  {meta && <p className="text-sm text-muted-foreground">{meta}</p>}
                </>
              )}
              <ListenButtons text={w.text} locale={locale} />
              {w.exampleEn && <p className="italic text-muted-foreground">{w.exampleEn}</p>}
            </div>
            {!feedback && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {RATINGS.map((r, i) => (
                  <Button
                    key={r}
                    variant="card"
                    disabled={pending}
                    className={cn("h-auto min-h-14 flex-col gap-0 rounded-2xl py-2", r === "again" && "text-destructive")}
                    onClick={() => answer(r, { correct: r !== "again" })}
                  >
                    <b>{tr(`vocab.rate.${r}`)}</b>
                    <small className="text-xs text-muted-foreground">{i + 1}</small>
                  </Button>
                ))}
              </div>
            )}
          </>
        )}
      </>
    );
  } else if (step.exercise === "choice") {
    const recognition = step.direction === "recognition";
    body = (
      <>
        {recognition && w.hasEntry && w.exampleEn ? (
          <>
            <p className="text-[19px] leading-8" data-testid="context-sentence">
              <KeywordText text={w.exampleEn} forms={[w.text, ...w.variants, ...(w.forms ?? [])]} />
            </p>
            <p className="text-sm text-muted-foreground">{fill(tr("vocab.s.pickMeaningOf"), { w: w.text })}</p>
          </>
        ) : recognition ? (
          <>
            <p className={big}>{w.text}</p>
            <p className="text-sm text-muted-foreground">{tr("vocab.s.pickMeaning")}</p>
          </>
        ) : step.cloze ? (
          <>
            <p className="text-[17px] font-medium leading-[26px]">{step.cloze}</p>
            <p className="text-sm text-muted-foreground">{tr("vocab.s.pickBlank")}</p>
          </>
        ) : (
          <>
            <p className="text-[17px] font-medium leading-[26px]">{w.meaningVi}</p>
            <p className="text-sm text-muted-foreground">{tr("vocab.s.pickWord")}</p>
          </>
        )}
        <div className="flex flex-col gap-2">
          {(step.choices ?? []).map((choice, i) => (
            <button
              key={i}
              type="button"
              disabled={Boolean(feedback) || pending}
              onClick={() => pick(i)}
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-2xl border border-input bg-card px-3.5 py-2 text-left hover:bg-muted disabled:cursor-default disabled:hover:bg-card",
                feedback && i === step.answer && "border-success bg-success/12 disabled:hover:bg-success/12",
                feedback && i === picked && i !== step.answer && "border-destructive bg-destructive/10 disabled:hover:bg-destructive/10",
              )}
            >
              <kbd className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold">{i + 1}</kbd>
              <span className="min-w-0 break-words">{choice}</span>
            </button>
          ))}
        </div>
      </>
    );
  } else if (step.exercise === "typing") {
    const letters = w.text.replace(/[^a-z]/gi, "").length;
    body = (
      <>
        {w.definitionEn && <p>{w.definitionEn}</p>}
        <p className="font-medium text-primary-text">{w.meaningVi}</p>
        <p className="text-sm text-muted-foreground">{fill(tr("vocab.s.letters"), { pos: w.pos ?? "", n: letters }).replace(/^ · /, "")}</p>
        {hint > 0 && (
          <p className="text-sm text-muted-foreground">
            {tr("vocab.s.hintText")} <b className="text-foreground">{w.text.slice(0, hint)}</b>
            {"·".repeat(Math.max(0, w.text.length - hint))}
          </p>
        )}
        <input
          autoFocus
          value={typed}
          disabled={Boolean(feedback)}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !feedback) {
              e.preventDefault();
              checkTyping();
            }
          }}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          aria-label={tr("vocab.s.typeLabel")}
          className={cn(
            "h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50",
            feedback && (feedback.ok ? "border-success" : "border-destructive"),
          )}
        />
        {!feedback && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button
              variant="ghost"
              className={btn}
              disabled={hint >= w.text.length}
              onClick={() => setHint((h) => Math.min(w.text.length, h + 2))}
            >
              {tr("vocab.s.hint")}
            </Button>
            <Button variant="ghost" className={btn} disabled={pending} onClick={() => answer("again", { correct: false })}>
              {tr("vocab.s.dunno")}
            </Button>
            <Button className={cn(btn, "font-bold")} disabled={pending || !typed.trim()} onClick={checkTyping}>
              {tr("vocab.s.check")}
            </Button>
          </div>
        )}
      </>
    );
  } else if (step.exercise === "sentence") {
    body = (
      <>
        <p className="text-[17px] font-medium leading-[26px]">{withBold(tr("vocab.s.writeSentence"), w.text)}</p>
        {w.meaningVi && <p className="text-sm text-muted-foreground">{w.meaningVi}</p>}
        <textarea
          autoFocus
          value={sentence}
          maxLength={300}
          disabled={Boolean(feedback)}
          onChange={(e) => setSentence(e.target.value)}
          aria-label={tr("vocab.s.yourSentence")}
          className="min-h-28 w-full field-sizing-content rounded-2xl border border-input bg-card p-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {!feedback && (
          <div className="flex flex-wrap items-center justify-end gap-2">
            <Button variant="ghost" className={btn} disabled={pending} onClick={() => answer("again", { correct: false })}>
              {tr("vocab.s.skip")}
            </Button>
            <Button className={cn(btn, "font-bold")} disabled={pending} onClick={checkSentence}>
              <Sparkles className="size-3.5" aria-hidden />
              {tr("vocab.s.grade")}
            </Button>
          </div>
        )}
      </>
    );
  }

  return frame(
    <section className="flex flex-col gap-3.5 rounded-[20px] border bg-card p-4 sm:p-6">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      {body}
      {feedback && (
        <div
          role="status"
          className={cn(
            "flex flex-col gap-1.5 rounded-2xl border px-4 py-3.5",
            feedback.later
              ? "border-amber-500/50 bg-amber-500/10"
              : feedback.ok
                ? "border-success/40 bg-success/8"
                : "border-destructive/40 bg-destructive/6",
          )}
        >
          <b className={feedback.later ? "text-warning" : feedback.ok ? "text-success" : "text-destructive"}>
            {tr(
              feedback.later
                ? "vocab.s.gradeLater"
                : feedback.ok
                  ? feedback.hint
                    ? "vocab.s.correctHint"
                    : "vocab.s.correct"
                  : "vocab.s.wrong",
            )}
          </b>
          {feedback.msg && <p className="text-sm">{feedback.msg}</p>}
          {!feedback.ok && (
            <p className="text-sm">
              {tr("vocab.s.answer")} <b>{w.text}</b>
            </p>
          )}
          <p className="text-sm">
            {w.meaningVi}
            {w.exampleEn && <span className="italic text-muted-foreground"> · {w.exampleEn}</span>}
          </p>
          {!!w.collocations?.length && <p className="text-sm text-muted-foreground">{w.collocations.join(" · ")}</p>}
          {feedback.nextDays !== undefined && (
            <p className="text-xs text-muted-foreground">
              {fill(tr("vocab.s.nextIn"), { n: feedback.nextDays })}
              {feedback.comesBack && ` · ${tr("vocab.s.comesBack")}`}
            </p>
          )}
          <div className="flex justify-end">
            <Button ref={nextRef} size="form" className="rounded-2xl font-bold" onClick={next}>
              {tr("vocab.s.next")}
              <KbdHint keys="Enter" />
            </Button>
          </div>
        </div>
      )}
    </section>,
  );
}
