"use client";

import "./pron.css";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Award,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Mic,
  PenLine,
  Repeat,
  RotateCcw,
  SkipForward,
  Target,
  Trophy,
  Volume2,
  X,
} from "lucide-react";
import type { PronCard, PronLearnerItem, PronResult, PronStepView } from "@exam-prep/core";
import { useRecorder } from "@/components/ws/use-recorder";
import { RoadFinish } from "@/components/road/road-finish";
import { ROAD_HREF } from "@/components/road/road-node";
import { SpeedPicker, storedRate, useAudioRate, useCtrlReplay } from "@/components/take/audio";
import { TakeHeader } from "@/components/take/take-header";
import { TAKE_COLUMN, TAKE_STAGE } from "@/components/take/stage";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { answerPronAction, finishPronAction, sayPronAction, startPronAction } from "../api/pronunciation-step-actions";
import { nextName, PRON_HREF, stepFull, stepName } from "@/components/pronunciation/helpers";
import { answerOf, answerText, blankDraft, isReady, ItemStage, promptOf, type Checked, type Draft } from "./pronunciation-items";

type Run = { id: string; items: PronLearnerItem[]; queue: number[]; pos: number; first: Record<number, boolean> };
type Phase = "cards" | "ex" | "result";
function usePlayer() {
  const audio = useRef<HTMLAudioElement | null>(null);
  const last = useRef<{ url: string; rate?: number } | null>(null);
  useEffect(() => () => audio.current?.pause(), []);
  const play = useCallback((url: string | null, rate?: number) => {
    if (!url) return;
    last.current = { url, rate };
    const el = audio.current ?? new Audio();
    audio.current = el;
    el.pause();
    el.src = url;
    el.playbackRate = rate ?? storedRate();
    void el.play().catch(() => undefined);
  }, []);
  useCtrlReplay(() => last.current && play(last.current.url, last.current.rate));
  return play;
}

export function PronLesson({ step, locale, roadNode }: { step: PronStepView; locale: Locale; roadNode: string | null }) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const router = useRouter();
  const play = usePlayer();
  const [audioRate, setAudioRate] = useAudioRate();
  const recorder = useRecorder();
  const hasCards = step.cards.length > 0;
  const [phase, setPhase] = useState<Phase>(hasCards ? "cards" : "ex");
  const [card, setCard] = useState(0);
  const [run, setRun] = useState<Run | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [checked, setChecked] = useState<Checked | null>(null);
  const [busy, setBusy] = useState<"start" | "check" | "say" | "finish" | null>(null);
  const [failed, setFailed] = useState<"start" | "finish" | null>(null);
  const [result, setResult] = useState<PronResult | null>(null);
  const swipeX = useRef<number | null>(null);

  const title = tr("pron.lessonTitle", { u: step.unitNo, step: stepFull(locale, step) });
  const exitHref = roadNode ? ROAD_HREF : PRON_HREF;

  const start = useCallback(async () => {
    setBusy("start");
    setFailed(null);
    const out = await startPronAction(step.code);
    setBusy(null);
    if (!out.ok) return setFailed("start");
    const { id, items } = out.value;
    setRun({ id, items, queue: items.map((_, i) => i), pos: 0, first: {} });
    setDraft(blankDraft(items[0]));
    setChecked(null);
    setResult(null);
    setPhase("ex");
  }, [step.code]);

  const started = useRef(false);
  useEffect(() => {
    if (hasCards || started.current) return;
    started.current = true;
    void start();
  }, [hasCards, start]);

  const index = run ? run.queue[run.pos] : -1;
  const item = run ? run.items[index] : null;
  const redo = run ? run.pos >= run.items.length : false;
  const lastInQueue = run ? run.pos + 1 >= run.queue.length : false;

  const settle = (outcome: Checked) => {
    setChecked(outcome);
    if (!run || redo || !outcome.counted) return;
    setRun({ ...run, first: { ...run.first, [index]: outcome.correct }, queue: outcome.correct ? run.queue : [...run.queue, index] });
  };

  const check = async () => {
    if (!run || !item || !draft || !isReady(item, draft) || busy) return;
    setBusy("check");
    const out = await answerPronAction(run.id, index, answerOf(item, draft));
    setBusy(null);
    if (!out.ok) return toast.error(tr("pron.error"));
    settle({ correct: out.value.correct, counted: true, item: out.value.item, audioUrl: out.value.audioUrl });
  };

  const skip = async () => {
    if (!run || !item || busy) return;
    setBusy("check");
    const out = await answerPronAction(run.id, index, { skip: true });
    setBusy(null);
    if (!out.ok) return toast.error(tr("pron.error"));
    settle({ correct: false, counted: true, skipped: true, item: out.value.item, audioUrl: out.value.audioUrl });
  };

  const record = async () => {
    if (!run || !item || busy) return;
    if (recorder.recording) return recorder.stop();
    const recording = await recorder.start(10);
    if (!recording) return toast.error(tr("pron.micDenied"), { description: tr("pron.micDeniedBody") });
    if (recording.silent) return toast(tr("pron.silent"), { description: tr("pron.silentBody") });
    const form = new FormData();
    form.set("audio", new File([recording.blob], "say", { type: recording.mimeType }));
    form.set("index", String(index));
    form.set("durationMs", String(recording.durationMs));
    setBusy("say");
    const out = await sayPronAction(run.id, form);
    setBusy(null);
    if (!out.ok) return toast.error(tr("pron.error"));
    const v = out.value;
    settle({ correct: v.correct, counted: v.available, item: v.item, audioUrl: v.audioUrl, heard: v.heard, score: v.score });
  };

  const finish = async () => {
    if (!run) return;
    setBusy("finish");
    setFailed(null);
    const out = await finishPronAction(run.id);
    setBusy(null);
    if (!out.ok) return setFailed("finish");
    setResult(out.value);
    setPhase("result");
    window.scrollTo({ top: 0 });
  };

  const next = () => {
    if (!run) return;
    if (lastInQueue) return void finish();
    const pos = run.pos + 1;
    setRun({ ...run, pos });
    setDraft(blankDraft(run.items[run.queue[pos]]));
    setChecked(null);
    window.scrollTo({ top: 0 });
  };

  let label: string;
  let bar: number;
  if (phase === "cards") {
    label = tr("pron.cardBar", { x: card + 1, y: step.cards.length });
    bar = 0;
  } else if (phase === "ex" && run) {
    const n = run.items.length;
    label = redo ? tr("pron.redoOf", { x: run.pos - n + 1, y: run.queue.length - n }) : tr("pron.qOf", { x: run.pos + 1, y: n });
    bar = (Math.min(run.pos, n) + (checked && !redo ? 1 : 0)) / n;
  } else {
    label = tr(phase === "result" ? "pron.result" : "pron.qOf", { x: 0, y: 0 });
    bar = phase === "result" ? 1 : 0;
  }

  const header = (
    <TakeHeader
      exit={{ label: roadNode ? tr("road.exit") : tr("pron.exit"), href: exitHref }}
      title={title}
      titleClassName="truncate"
      below={
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t px-3 py-2 sm:px-6">
          <span className="shrink-0 text-sm font-medium tabular-nums text-muted-foreground" data-testid="pn-progress">
            {label}
          </span>
          <span
            className="h-2 min-w-24 flex-1 overflow-hidden rounded-full bg-muted"
            role="progressbar"
            aria-valuenow={Math.round(bar * 100)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={label}
          >
            <i className="block h-full rounded-full bg-[var(--pron)] transition-[width]" style={{ width: `${bar * 100}%` }} />
          </span>
          <SpeedPicker locale={locale} rate={audioRate} onChange={setAudioRate} />
        </div>
      }
    />
  );

  let body: React.ReactNode = null;
  let foot: React.ReactNode = null;

  if (phase === "cards") {
    const lastCard = card >= step.cards.length - 1;
    const goCard = (d: number) => setCard((c) => Math.max(0, Math.min(step.cards.length - 1, c + d)));
    const toExercises = () => void start();
    body = (
      <>
        <section
          className="pn-panel pn-card"
          aria-roledescription="card"
          aria-label={tr("pron.cardN", { x: card + 1, y: step.cards.length })}
          onPointerDown={(e) => (swipeX.current = e.clientX)}
          onPointerUp={(e) => {
            if (swipeX.current == null) return;
            const dx = e.clientX - swipeX.current;
            swipeX.current = null;
            if (Math.abs(dx) >= 50) goCard(dx < 0 ? 1 : -1);
          }}
          data-testid="pn-card"
        >
          <RuleCard card={step.cards[card]} label={tr("pron.cardN", { x: card + 1, y: step.cards.length })} locale={locale} onPlay={play} />
        </section>
        {step.cards.length > 1 && <p className="pn-hintline pn-swipe">{tr("pron.swipe")}</p>}
        {failed === "start" && <p className="pn-hintline text-destructive">{tr("pron.error")}</p>}
      </>
    );
    foot = (
      <div className="pn-foot">
        <div className="pn-foot-in row">
          <div className="pn-cnav">
            <button type="button" className="pn-ibtn" onClick={() => goCard(-1)} disabled={card === 0} aria-label={tr("pron.cardPrev")}>
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <span className="pn-dots" aria-label={tr("pron.cardBar", { x: card + 1, y: step.cards.length })}>
              {step.cards.map((_, i) => (
                <i key={i} className={cn(i === card && "on")} />
              ))}
            </span>
            <button
              type="button"
              className="pn-ibtn"
              onClick={() => (lastCard ? toExercises() : goCard(1))}
              aria-label={tr("pron.cardNext")}
            >
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </div>
          <button
            type="button"
            className="pn-btn pri"
            onClick={() => (lastCard ? toExercises() : goCard(1))}
            disabled={busy === "start"}
            data-testid="pn-card-next"
          >
            {busy === "start" ? (
              <Loader2 className="size-4 animate-spin" aria-hidden />
            ) : (
              lastCard && <PenLine className="size-4" aria-hidden />
            )}
            {tr(lastCard ? "pron.toExercises" : "pron.next")}
          </button>
        </div>
      </div>
    );
  } else if (phase === "ex") {
    if (!run || !item || !draft) {
      body = failed ? (
        <button type="button" className="pn-btn out mx-auto" onClick={() => void start()}>
          {tr("pron.sendFailed")}
        </button>
      ) : (
        <Loader2 className="mx-auto size-6 animate-spin text-muted-foreground" aria-hidden />
      );
    } else {
      const ready = isReady(item, draft);
      body = (
        <section className="pn-panel pn-q" data-testid="pn-item" data-type={item.type}>
          <div className="pn-qh">
            <span className="pn-chip-t">{tr(`pron.type.${item.type}`)}</span>
            {redo && (
              <span className="pn-chip-t warn">
                <Repeat className="size-3" aria-hidden />
                {tr("pron.redoChip")}
              </span>
            )}
          </div>
          <h2 className="pn-p">{promptOf(locale, item)}</h2>
          <div className="pn-stage">
            <ItemStage
              item={item}
              draft={draft}
              checked={checked}
              locale={locale}
              onDraft={setDraft}
              onPlay={play}
              onSubmit={() => void check()}
              onPickFirst={() => toast(tr("pron.pickFirst"), { description: tr("pron.pickFirstBody") })}
            />
            {item.type === "say" && !checked && (
              <div className="pn-micw">
                <button
                  type="button"
                  className={cn("pn-mic", recorder.recording && "on")}
                  onClick={() => void record()}
                  disabled={busy === "say"}
                  aria-label={tr(recorder.recording ? "pron.recStop" : "pron.rec")}
                  data-testid="pn-mic"
                >
                  {busy === "say" ? (
                    <Loader2 className="size-7 animate-spin" aria-hidden />
                  ) : recorder.recording ? (
                    <span className="pn-stop" />
                  ) : (
                    <Mic className="size-[30px]" aria-hidden />
                  )}
                </button>
                <span className="pn-hintline">
                  {tr(busy === "say" ? "pron.grading" : recorder.recording ? "pron.recOn" : "pron.recHint")}
                </span>
              </div>
            )}
          </div>
        </section>
      );
      const goLabel = tr(lastInQueue ? "pron.seeResult" : "pron.continue");
      const goButton = (
        <button type="button" className="pn-btn pri" onClick={next} disabled={busy === "finish"} data-testid="pn-next" autoFocus>
          {busy === "finish" && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {failed === "finish" ? tr("pron.sendFailed") : goLabel}
        </button>
      );
      if (!checked) {
        foot =
          item.type === "say" ? (
            <div className="pn-foot">
              <div className="pn-foot-in row">
                <span className="pn-fh">{tr("pron.cantSpeak")}</span>
                <button
                  type="button"
                  className="pn-btn ghost"
                  onClick={() => void skip()}
                  disabled={busy != null || recorder.recording}
                  data-testid="pn-skip"
                >
                  {tr("pron.skip")}
                </button>
              </div>
            </div>
          ) : (
            <div className="pn-foot">
              <div className="pn-foot-in row">
                <span className="pn-fh" />
                <button
                  type="button"
                  className="pn-btn pri"
                  onClick={() => void check()}
                  disabled={!ready || busy != null}
                  data-testid="pn-check"
                >
                  {busy === "check" && <Loader2 className="size-4 animate-spin" aria-hidden />}
                  {tr("pron.check")}
                </button>
              </div>
            </div>
          );
      } else if (!checked.counted) {
        foot = (
          <div className="pn-foot">
            <div className="pn-foot-in row">
              <div className="pn-fb" role="status">
                <span className="pn-fi neutral">
                  <Mic className="size-[22px]" aria-hidden />
                </span>
                <div>
                  <b>{tr("pron.noGrader")}</b>
                  <p className="pn-ans">{tr("pron.noGraderBody")}</p>
                </div>
              </div>
              {goButton}
            </div>
          </div>
        );
      } else {
        const full = checked.item;
        const isSay = item.type === "say";
        const heading = checked.skipped
          ? tr("pron.skipped")
          : checked.correct
            ? isSay
              ? checked.score != null
                ? tr("pron.sayPass", { n: checked.score })
                : tr("pron.sayPassPlain")
              : tr("pron.right")
            : isSay
              ? tr("pron.sayFail")
              : tr("pron.wrong");
        const line = checked.skipped
          ? tr("pron.skippedBody")
          : isSay
            ? checked.heard != null
              ? tr("pron.heard", { w: checked.heard })
              : null
            : checked.correct
              ? null
              : tr("pron.answer", { a: answerText(locale, full, draft) });
        foot = (
          <div className={cn("pn-foot", checked.correct ? "ok" : "bad")} data-testid="pn-feedback" data-correct={checked.correct}>
            <div className="pn-foot-in row">
              <div className="pn-fb" role="status">
                <span className="pn-fi">
                  {checked.skipped ? (
                    <SkipForward className="size-[22px]" aria-hidden />
                  ) : checked.correct ? (
                    <Check className="size-[22px]" aria-hidden />
                  ) : (
                    <X className="size-[22px]" aria-hidden />
                  )}
                </span>
                <div>
                  <b>{heading}</b>
                  {line && <p className="pn-ans">{line}</p>}
                  {!checked.skipped && (
                    <p className="pn-why">
                      <b>{tr("pron.why")}</b> {full.why}
                    </p>
                  )}
                </div>
              </div>
              {goButton}
            </div>
          </div>
        );
      }
    }
  } else if (result) {
    body = (
      <ResultView
        result={result}
        step={step}
        locale={locale}
        roadNode={roadNode}
        title={title}
        onPlay={play}
        busy={busy === "start"}
        onAgain={() => void start()}
        onCards={() => {
          setCard(0);
          setPhase("cards");
          setRun(null);
          window.scrollTo({ top: 0 });
        }}
        onContinue={() => router.push(PRON_HREF)}
      />
    );
  }

  return (
    <div className="pn-lesson flex min-h-screen flex-col" data-testid="pron-lesson" data-phase={phase}>
      {header}
      <main className={TAKE_STAGE}>
        <div className={cn(TAKE_COLUMN, "flex flex-col gap-4")}>{body}</div>
      </main>
      {foot && <div className="sticky bottom-0 z-10">{foot}</div>}
    </div>
  );
}

function RuleCard({
  card,
  label,
  locale,
  onPlay,
}: {
  card: PronCard;
  label: string;
  locale: Locale;
  onPlay: (url: string | null) => void;
}) {
  return (
    <>
      <small className="pn-cn">
        <BookOpen className="size-3.5" aria-hidden />
        {label}
      </small>
      <h2>{card.heading}</h2>
      {card.body && <p className="pn-cp">{card.body}</p>}
      {card.split && (
        <div className="pn-split">
          {card.split.map(([letters, sound], i) => (
            <span key={i} className="pn-sp">
              <b>{letters}</b>
              <small>{sound}</small>
            </span>
          ))}
        </div>
      )}
      <ul className="pn-exl">
        {card.examples.map((ex) => (
          <li key={`${ex.word}${ex.ipa}`}>
            {ex.audioUrl ? (
              <button
                type="button"
                className="pn-ibtn pn-pb"
                onClick={() => onPlay(ex.audioUrl)}
                aria-label={fill(t(locale, "pron.listen"), { w: ex.word })}
              >
                <Volume2 className="size-5" aria-hidden />
              </button>
            ) : (
              <span className="pn-ibtn" aria-hidden />
            )}
            <span className="pn-ew">
              <b>{ex.word}</b>
              <span className="pn-i">{ex.ipa}</span>
            </span>
            {ex.note && <small>{ex.note}</small>}
          </li>
        ))}
      </ul>
    </>
  );
}

function Ring({ percent }: { percent: number }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  return (
    <svg width="96" height="96" viewBox="0 0 96 96" className="pn-ring" role="img" aria-label={`${percent}%`}>
      <circle cx="48" cy="48" r={r} fill="none" strokeWidth="8" className="pn-ring-bg" />
      <circle
        cx="48"
        cy="48"
        r={r}
        fill="none"
        strokeWidth="8"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - percent / 100)}
        transform="rotate(-90 48 48)"
        className="pn-ring-fg"
      />
      <text x="48" y="54" textAnchor="middle" className="pn-ring-t">
        {percent}%
      </text>
    </svg>
  );
}

function ResultView({
  result,
  step,
  locale,
  roadNode,
  title,
  onPlay,
  busy,
  onAgain,
  onCards,
  onContinue,
}: {
  result: PronResult;
  step: PronStepView;
  locale: Locale;
  roadNode: string | null;
  title: string;
  onPlay: (url: string | null) => void;
  busy: boolean;
  onAgain: () => void;
  onCards: () => void;
  onContinue: () => void;
}) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const name = stepName(locale, result);
  const opened = result.opened ? nextName(locale, result, result.opened) : null;
  const again = (
    <button type="button" className={cn("pn-btn", result.passed ? "out" : "pri")} onClick={onAgain} disabled={busy} data-testid="pn-again">
      {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <RotateCcw className="size-4" aria-hidden />}
      {tr("pron.retry")}
    </button>
  );
  return (
    <>
      <section className="pn-panel pn-res" data-testid="pn-result" data-passed={result.passed}>
        <Ring percent={result.percent} />
        <h1>{tr("pron.resTitle", { v: tr(result.passed ? "pron.pass" : "pron.fail"), x: result.correct, y: result.counted })}</h1>
        <p className="text-sm text-muted-foreground">{tr("pron.lessonTitle", { u: step.unitNo, step: stepFull(locale, step) })}</p>
        {result.passed ? (
          <p className="pn-goal ok">
            <Award className="size-4" aria-hidden />
            {opened ? tr("pron.resDone", { step: name, next: opened }) : tr("pron.resDoneOnly", { step: name })}
          </p>
        ) : (
          <p className="pn-goal">
            <Target className="size-4" aria-hidden />
            {tr("pron.resNeed", { next: nextName(locale, result, result.next) })}
          </p>
        )}
        {result.unitDone && (
          <p className="pn-goal ok">
            <Trophy className="size-4" aria-hidden />
            {tr("pron.resUnitDone", { n: result.unitDone.unitNo, p: result.unitDone.average })}
          </p>
        )}
        {roadNode && result.passed && <RoadFinish node={roadNode} locale={locale} title={title} className="mt-2" />}
      </section>

      {result.wrong.length > 0 && (
        <section className="pn-panel pn-wrong">
          <h2>{tr("pron.wrongList", { n: result.wrong.length })}</h2>
          <p className="text-sm text-muted-foreground">{tr("pron.wrongSub")}</p>
          <ul className="pn-wl">
            {result.wrong.map((w) => (
              <li key={w.index} className="pn-wr">
                {w.audioUrl ? (
                  <button
                    type="button"
                    className="pn-ibtn pn-pb"
                    onClick={() => onPlay(w.audioUrl)}
                    aria-label={tr("pron.listenAgain", { w: w.label })}
                  >
                    <Volume2 className="size-5" aria-hidden />
                  </button>
                ) : (
                  <span className="pn-ibtn" aria-hidden />
                )}
                <div>
                  <span className="flex flex-wrap items-center gap-2">
                    <b>{w.label}</b>
                    <span className="pn-chip-t mut">{tr(`pron.type.${w.item.type}`)}</span>
                  </span>
                  <p>{tr("pron.answer", { a: answerText(locale, w.item) })}</p>
                  <small className="text-muted-foreground">{w.item.why}</small>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      {!(roadNode && result.passed) && (
        <div className="pn-rb">
          {result.passed ? (
            <>
              <button type="button" className="pn-btn pri" onClick={onContinue} data-testid="pn-continue">
                {tr("pron.continue")}
                <ChevronRight className="size-4" aria-hidden />
              </button>
              {again}
            </>
          ) : (
            <>
              {again}
              {result.hasCards && step.cards.length > 0 && (
                <button type="button" className="pn-btn out" onClick={onCards}>
                  <BookOpen className="size-4" aria-hidden />
                  {tr("pron.reviewCards")}
                </button>
              )}
              <Link href={roadNode ? ROAD_HREF : PRON_HREF} className="pn-btn ghost">
                {roadNode ? tr("road.finish.back") : tr("pron.backPath")}
              </Link>
            </>
          )}
        </div>
      )}
      {roadNode && result.passed && <div className="pn-rb">{again}</div>}
    </>
  );
}
