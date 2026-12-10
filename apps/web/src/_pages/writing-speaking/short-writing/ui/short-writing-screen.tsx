"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Clock, Info, Loader2, Minus, RotateCcw, Sparkles, X } from "lucide-react";
import { toast } from "sonner";
import type { ShortResult, ShortWritingView } from "@exam-prep/core";
import { countWords } from "@exam-prep/core/src/modules/writing-speaking/domain/text";
import {
  PARAGRAPH_MAX_WORDS,
  PARAGRAPH_MIN_WORDS,
  SENTENCES_NEEDED,
  canSubmitShort,
  longSentences,
} from "@exam-prep/core/src/modules/writing-speaking/domain/short-text";
import { s4Action } from "@/shared/api";
import { Button } from "@/shared/ui";
import { RoadFinish } from "@/entities/learning-road";
import { ROAD_HREF } from "@/entities/learning-road";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { card, chip, outlineBtn, primaryBtn, WsHeader } from "@/features/writing-speaking";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";

type Save = { state: "idle" | "saving" | "saved" | "offline"; at?: string };
const hm = (iso: string) => new Date(iso).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit", timeZone: DEFAULT_TIMEZONE });
const WRITING_HREF = "/ielts/mock-tests?skill=writing";
const POLL_MS = 3000;

export function ShortWritingScreen({ initial, locale, roadNode }: { initial: ShortWritingView; locale: Locale; roadNode: string | null }) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const [data, setData] = useState(initial);
  const [text, setText] = useState(initial.text);
  const [save, setSave] = useState<Save>(initial.savedAt ? { state: "saved", at: initial.savedAt } : { state: "idle" });
  const [busy, setBusy] = useState(false);
  const textRef = useRef(text);
  textRef.current = text;
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const mode = data.mode;
  const title = tr(`sw.title.${mode}`);
  const grammar = tr(`road.grammar.${data.grammar}`);
  const editing = data.state === "draft";

  const flush = useCallback(async () => {
    if (!dirty.current) return;
    const sent = textRef.current;
    setSave((s) => ({ ...s, state: "saving" }));
    try {
      const res = await s4Action<{ savedAt: string }>("PUT", `/ielts/writing/short/${data.id}/draft`, { text: sent });
      if (textRef.current === sent) dirty.current = false;
      setSave({ state: "saved", at: res.savedAt });
    } catch {
      setSave((s) => ({ ...s, state: "offline" }));
    }
  }, [data.id]);

  useEffect(() => {
    if (save.state !== "offline") return;
    const id = setInterval(() => void flush(), 10_000);
    return () => clearInterval(id);
  }, [save.state, flush]);

  useEffect(() => {
    if (data.state === "draft" || new URLSearchParams(window.location.search).get("id") === data.id) return;
    router.replace(
      `/ielts/writing/short?mode=${data.mode}&unit=${data.unit}&id=${data.id}${roadNode ? `&from=road&node=${roadNode}` : ""}`,
      { scroll: false },
    );
  }, [data.state, data.id, data.mode, data.unit, roadNode, router]);

  useEffect(() => {
    if (data.state !== "grading") return;
    const id = setInterval(() => {
      s4Action<ShortWritingView>("POST", `/ielts/writing/short/${data.id}/refresh`)
        .then(setData)
        .catch(() => undefined);
    }, POLL_MS);
    return () => clearInterval(id);
  }, [data.state, data.id]);

  const onChange = (value: string) => {
    setText(value);
    dirty.current = true;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 2000);
  };

  const submit = async () => {
    if (!canSubmitShort(mode, text) || busy) return;
    setBusy(true);
    if (timer.current) clearTimeout(timer.current);
    try {
      const next = await s4Action<ShortWritingView>("POST", `/ielts/writing/short/${data.id}/submit`, { text });
      dirty.current = false;
      setData(next);
      window.scrollTo({ top: 0 });
    } catch {
      toast.error(tr("s4.submitFailed"));
    } finally {
      setBusy(false);
    }
  };

  const redo = async () => {
    setBusy(true);
    try {
      const next = await s4Action<ShortWritingView>("POST", "/ielts/writing/short", { unit: data.unit, fresh: true });
      setData(next);
      setText("");
      setSave({ state: "idle" });
      router.replace(`/ielts/writing/short?mode=${mode}&unit=${data.unit}${roadNode ? `&from=road&node=${roadNode}` : ""}`, {
        scroll: false,
      });
    } catch {
      toast.error(tr("s4.saveFailed"));
    } finally {
      setBusy(false);
    }
  };

  const regrade = async () => {
    setBusy(true);
    try {
      setData(await s4Action<ShortWritingView>("POST", `/ielts/writing/short/${data.id}/regrade`));
    } catch {
      toast.error(tr("s4.saveFailed"));
    } finally {
      setBusy(false);
    }
  };

  const exit = async () => {
    await flush();
    router.push(roadNode ? ROAD_HREF : WRITING_HREF);
  };

  return (
    <div className="flex min-h-screen flex-col">
      <WsHeader
        exit={{ label: roadNode ? tr("road.exit") : tr("s4.write"), onClick: () => void exit(), wide: Boolean(roadNode) }}
        title={title}
      >
        {editing && (
          <Button
            size="form"
            className="h-11 rounded-full px-4 font-bold sm:px-5"
            disabled={busy || !canSubmitShort(mode, text)}
            onClick={() => void submit()}
            data-testid="sw-submit"
          >
            {tr("s4.submit")}
          </Button>
        )}
      </WsHeader>
      {editing ? (
        <Editor data={data} text={text} onChange={onChange} onBlur={() => void flush()} save={save} locale={locale} grammar={grammar} />
      ) : (
        <main className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 sm:p-6" data-testid="sw-result">
          {data.state === "done" && data.result ? (
            <Result result={data.result} mode={mode} title={title} wordCount={data.wordCount} locale={locale} />
          ) : (
            <section className={cn(card, "flex flex-col items-center gap-2 py-8 text-center")} role="status">
              {data.state === "grading" ? (
                <Sparkles className="size-9 text-primary" aria-hidden />
              ) : data.state === "failed" ? (
                <X className="size-9 text-destructive" aria-hidden />
              ) : (
                <Clock className="size-9 text-warning" aria-hidden />
              )}
              <h1 className="text-lg font-bold">
                {data.state === "grading"
                  ? tr("sw.grading")
                  : data.state === "failed"
                    ? fill(tr("s4.failedTitle"), { reason: tr(`s4.reason.${data.failReason ?? "unknown"}`) })
                    : data.state === "nokey"
                      ? tr("s4.noKeyTitle")
                      : tr("sw.quotaTitle")}
              </h1>
              <p className="text-sm text-muted-foreground">
                {data.state === "grading"
                  ? tr("sw.gradingHint")
                  : data.state === "nokey"
                    ? tr("sw.noKeyBody")
                    : data.state === "quota"
                      ? tr("sw.quotaBody")
                      : ""}
              </p>
              {data.state === "grading" && <Loader2 className="mt-2 size-5 animate-spin text-muted-foreground" aria-hidden />}
              {data.state === "failed" && (
                <button type="button" className={outlineBtn} disabled={busy} onClick={() => void regrade()}>
                  <RotateCcw className="size-4" aria-hidden />
                  {tr("s4.regrade")}
                </button>
              )}
            </section>
          )}
          {data.state !== "done" && (
            <section className={card}>
              <h2 className="font-bold">{tr("s4.yourEssay")}</h2>
              <p className="mt-2 whitespace-pre-line text-[15px] leading-relaxed">{data.text}</p>
            </section>
          )}
          <section className={cn(card, "flex flex-col items-center gap-3")}>
            {roadNode && <RoadFinish node={roadNode} locale={locale} title={title} />}
            <div className="flex flex-wrap justify-center gap-2">
              {!roadNode && (
                <a href={WRITING_HREF} className={primaryBtn}>
                  {tr("sw.backWriting")}
                </a>
              )}
              {data.state !== "grading" && (
                <button type="button" className={outlineBtn} disabled={busy} onClick={() => void redo()} data-testid="sw-redo">
                  <RotateCcw className="size-4" aria-hidden />
                  {tr("sw.redo")}
                </button>
              )}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

function Editor({
  data,
  text,
  onChange,
  onBlur,
  save,
  locale,
  grammar,
}: {
  data: ShortWritingView;
  text: string;
  onChange: (v: string) => void;
  onBlur: () => void;
  save: Save;
  locale: Locale;
  grammar: string;
}) {
  const tr = (key: string) => t(locale, key);
  const mode = data.mode;
  const words = countWords(text);
  const sentences = longSentences(text);
  const need =
    mode === "sentence"
      ? sentences < SENTENCES_NEEDED
        ? fill(tr("sw.needSentences"), { n: SENTENCES_NEEDED - sentences })
        : ""
      : words < PARAGRAPH_MIN_WORDS
        ? fill(tr("sw.needWords"), { n: PARAGRAPH_MIN_WORDS - words })
        : words > PARAGRAPH_MAX_WORDS
          ? tr("sw.tooLong")
          : "";
  const reqs: { label: string; ok: boolean | null }[] =
    mode === "sentence"
      ? [
          { label: tr("sw.req.sentences"), ok: sentences >= SENTENCES_NEEDED },
          { label: fill(tr("sw.req.grammar"), { grammar }), ok: null },
        ]
      : [
          { label: tr("sw.req.words"), ok: words >= PARAGRAPH_MIN_WORDS && words <= PARAGRAPH_MAX_WORDS },
          { label: tr("sw.req.topic"), ok: null },
          { label: tr("sw.req.support"), ok: null },
          { label: tr("sw.req.conclusion"), ok: null },
          { label: fill(tr("sw.req.grammar"), { grammar }), ok: null },
        ];
  return (
    <div className="flex flex-1 flex-col md:flex-row">
      <section aria-label={tr("s4.promptLabel")} className="border-b p-4 sm:p-6 md:w-[42%] md:border-b-0 md:border-r">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
          {fill(tr("sw.cap"), { unit: data.unit, grammar })}
        </p>
        <h1 className="mt-2 text-lg font-bold leading-snug" data-testid="sw-prompt">
          {tr(`sw.prompt.u${data.unit}v${data.variant}`)}
        </h1>
        <ul className="mt-4 space-y-2">
          {reqs.map((r) => (
            <li key={r.label} className={cn("flex items-start gap-2 text-sm", r.ok && "text-success")}>
              {r.ok === null ? (
                <Sparkles className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              ) : r.ok ? (
                <Check className="mt-0.5 size-4 shrink-0" aria-hidden />
              ) : (
                <Minus className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden />
              )}
              <span className="flex-1">{r.label}</span>
              {r.ok === null && <small className="shrink-0 text-xs text-muted-foreground">{tr("sw.aiChecks")}</small>}
            </li>
          ))}
        </ul>
        <p className="mt-4 rounded-xl bg-muted px-3 py-2.5 text-sm text-muted-foreground">{tr(`sw.hint.${mode}`)}</p>
      </section>
      <section aria-label={tr(`sw.title.${mode}`)} className="flex flex-1 flex-col gap-2 p-4 sm:p-6">
        <textarea
          value={text}
          onChange={(e) => onChange(e.target.value)}
          onBlur={onBlur}
          placeholder={tr(`sw.placeholder.${mode}`)}
          aria-label={tr(`sw.title.${mode}`)}
          spellCheck={false}
          data-testid="sw-text"
          className={cn(
            "flex-1 resize-none rounded-2xl border bg-card p-4 text-[15px] leading-relaxed outline-none focus-visible:ring-3 focus-visible:ring-ring/40",
            mode === "sentence" ? "min-h-[40vh]" : "min-h-[50vh]",
          )}
        />
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          <span className="font-semibold tabular-nums" data-testid="sw-count">
            {mode === "sentence"
              ? fill(tr("sw.count.sentence"), { w: words, n: Math.min(sentences, 9) })
              : fill(tr("sw.count.paragraph"), { w: words })}
          </span>
          {need && <span className="text-warning">{need}</span>}
          <span aria-live="polite" className={cn("ml-auto text-muted-foreground", save.state === "offline" && "text-destructive")}>
            {save.state === "offline"
              ? tr("s4.offline")
              : save.state === "saving"
                ? tr("s4.saving")
                : save.at
                  ? fill(tr("s4.savedAt"), { t: hm(save.at) })
                  : tr("sw.autosave")}
          </span>
        </div>
      </section>
    </div>
  );
}

function Marked({ text, fixes }: { text: string; fixes: ShortResult["sentences"][number]["fixes"] }) {
  const parts: React.ReactNode[] = [];
  let rest = text;
  let key = 0;
  for (const f of fixes) {
    const at = rest.indexOf(f.from);
    if (at < 0) continue;
    parts.push(rest.slice(0, at));
    parts.push(
      <del key={key++} className="rounded-[3px] bg-destructive/12 px-0.5 text-destructive">
        {f.from}
      </del>,
      <ins key={key++} className="ml-[3px] rounded-[3px] bg-success/14 px-[3px] font-semibold text-success no-underline">
        {f.to}
      </ins>,
    );
    rest = rest.slice(at + f.from.length);
  }
  parts.push(rest);
  return <>{parts}</>;
}

function Result({
  result,
  mode,
  title,
  wordCount,
  locale,
}: {
  result: ShortResult;
  mode: "sentence" | "paragraph";
  title: string;
  wordCount: number;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const errors = result.sentences.reduce((n, s) => n + s.fixes.length, 0);
  const toFix = result.sentences.filter((s) => s.fixes.length).length;
  const structure = mode === "paragraph" ? (result.structure ?? []) : [];
  const okParts = structure.filter((p) => p.ok).length;
  return (
    <>
      <section className={cn(card, "flex items-start gap-4 md:items-center")}>
        <div
          className="flex size-[68px] shrink-0 items-center justify-center gap-px rounded-full border-4 border-primary md:size-[84px]"
          aria-label={fill(tr("sw.scoreLabel"), { n: result.score })}
        >
          <b className="text-2xl tabular-nums md:text-[30px]">{result.score}</b>
          <small className="mt-2 text-xs text-muted-foreground">/10</small>
        </div>
        <div className="min-w-0">
          <h1 className="text-lg font-bold">{fill(tr("sw.done"), { title })}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{result.summary}</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <span className={cn(chip, "border-success/40 text-success")}>
              {mode === "sentence"
                ? fill(tr("sw.chip.sentences"), { n: result.sentences.length })
                : fill(tr("sw.chip.words"), { n: wordCount })}
            </span>
            <span className={cn(chip, errors ? "border-warning/40 text-warning" : "border-success/40 text-success")}>
              {errors ? fill(tr("sw.chip.errors"), { n: errors }) : tr("sw.chip.noErrors")}
            </span>
            {structure.length > 0 && (
              <span
                className={cn(chip, okParts === structure.length ? "border-success/40 text-success" : "border-warning/40 text-warning")}
              >
                {fill(tr("sw.chip.structure"), { x: okParts })}
              </span>
            )}
          </div>
        </div>
      </section>
      {structure.length > 0 && (
        <section className={card}>
          <h2 className="font-bold">{tr("sw.structure")}</h2>
          <ul className="mt-3 grid grid-cols-1 gap-2 md:grid-cols-2">
            {structure.map((p) => (
              <li
                key={p.part}
                className={cn(
                  "grid grid-cols-[auto_1fr] items-center gap-x-2 rounded-xl px-3 py-2.5 text-sm",
                  p.ok ? "bg-muted" : "bg-warning/12",
                )}
              >
                {p.ok ? <Check className="size-4 text-success" aria-hidden /> : <X className="size-4 text-warning" aria-hidden />}
                <b className="font-semibold">{tr(`sw.part.${p.part}`)}</b>
                {p.note && <small className="col-start-2 text-xs text-muted-foreground">{p.note}</small>}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className={card}>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-bold">{tr("sw.perSentence")}</h2>
          {toFix > 0 && <span className={cn(chip, "text-muted-foreground")}>{fill(tr("sw.toFix"), { n: toFix })}</span>}
        </div>
        <ol className="mt-3 flex flex-col" data-testid="sw-sentences">
          {result.sentences.map((s, i) => {
            const fix = s.fixes.length > 0;
            return (
              <li key={i} className="flex gap-3 border-t py-3.5 first:border-t-0 first:pt-1">
                <span
                  className={cn(
                    "flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-bold",
                    fix ? "bg-warning/20 text-warning" : "bg-success/20 text-success",
                  )}
                  aria-label={fill(tr(fix ? "sw.sentenceFix" : "sw.sentenceOk"), { n: i + 1 })}
                >
                  {fix ? i + 1 : <Check className="size-3.5" aria-hidden />}
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-2 text-[15px]">
                  <p className="leading-[26px]">
                    <Marked text={s.text} fixes={s.fixes} />
                  </p>
                  {s.better && (
                    <p className="flex items-start gap-2 rounded-xl bg-primary/10 px-3 py-2.5 text-sm">
                      <Sparkles className="mt-0.5 size-4 shrink-0 text-primary-text" aria-hidden />
                      <span>
                        <small className="block text-[11px] font-bold tracking-wider text-primary-text uppercase">{tr("sw.better")}</small>
                        {s.better}
                      </span>
                    </p>
                  )}
                  {s.why && (
                    <p className="flex gap-1.5 text-[13px] text-muted-foreground">
                      <Info className="mt-[3px] size-3.5 shrink-0" aria-hidden />
                      <span>{s.why}</span>
                    </p>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
    </>
  );
}
