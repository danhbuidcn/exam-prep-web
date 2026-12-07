"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Check, Loader2, Play, X } from "lucide-react";
import { s3Action } from "@/app/(app)/ielts/s3-actions";
import { RoadFinish } from "@/components/road/road-finish";
import { ROAD_HREF } from "@/components/road/road-node";
import { AudioBar } from "@/components/take/audio";
import { TakeHeader } from "@/components/take/take-header";
import { clearSaved, lessonScope, SavedScope, useSavedScope, useSavedState } from "@/components/take/saved-state";
import { useStepNav } from "@/components/take/use-step-nav";
import { Button } from "@/components/ui/button";
import { EditDialog } from "@/components/ui/edit-dialog";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { EntryCard } from "./entry-card";
import { GroupDiagram, groupMeta } from "./group-diagram";
import type { GroupDetail, GroupDone, GroupSentenceResult } from "./group-types";
import { Chip, say } from "./parts";

type StepKind = "hook" | "passage" | "card" | "contrast" | "match" | "fill" | "coll" | "form" | "listen" | "recall" | "write" | "done";
type Step = { id: string; kind: StepKind; i?: number };
const PRACTICE: StepKind[] = ["match", "fill", "coll", "form", "listen", "recall"];

/** Steps of one group session, in the order of the F9 spec; steps without data (no contrast, no exercise) are left out. */
export function buildSteps(group: Pick<GroupDetail, "words" | "contrast" | "exercises">): Step[] {
  const x = group.exercises;
  const steps: Step[] = [{ id: "hook", kind: "hook" }, { id: "passage", kind: "passage" }];
  group.words.forEach((_, i) => steps.push({ id: `card-${i}`, kind: "card", i }));
  if (group.contrast) steps.push({ id: "contrast", kind: "contrast" });
  steps.push({ id: "match", kind: "match" });
  if (x.fill) steps.push({ id: "fill", kind: "fill" });
  if (x.coll) steps.push({ id: "coll", kind: "coll" });
  if (x.form) steps.push({ id: "form", kind: "form" });
  if (x.listen) steps.push({ id: "listen", kind: "listen" });
  if (x.recall) steps.push({ id: "recall", kind: "recall" });
  if (x.write) steps.push({ id: "write", kind: "write" });
  steps.push({ id: "done", kind: "done" });
  return steps;
}

const normalize = (s: string) => s.toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ").trim().replace(/[\s.!?,;:]+$/, "");

/** One word-group lesson. Place and answers are kept in this browser across a reload until the lesson is finished. */
export function GroupSession({ group, locale, roadNode, userId }: { group: GroupDetail; locale: Locale; roadNode: string | null; userId: string }) {
  return (
    <SavedScope scope={lessonScope(userId, "group", group.slug)}>
      <GroupLesson group={group} locale={locale} roadNode={roadNode} />
    </SavedScope>
  );
}

const isBooleanRecord = (saved: unknown): saved is Record<string, boolean> => typeof saved === "object" && saved !== null && !Array.isArray(saved);

function GroupLesson({ group, locale, roadNode }: { group: GroupDetail; locale: Locale; roadNode: string | null }) {
  const tr = (key: string) => t(locale, key);
  const steps = useMemo(() => buildSteps(group), [group]);
  const nav = useStepNav(steps.length);
  const { index, max } = nav;
  const [results, setResults] = useSavedState<Record<string, boolean>>("results", {}, isBooleanRecord);
  const practiceIds = steps.filter((s) => PRACTICE.includes(s.kind)).map((s) => s.id);
  const firstTryCorrect = practiceIds.filter((id) => results[id]).length;

  const record = useCallback((id: string, correct: boolean) => setResults((r) => (id in r ? r : { ...r, [id]: correct })), [setResults]);
  const next = nav.next;
  const exit = roadNode ? { label: tr("road.exit"), href: ROAD_HREF } : { label: tr("grp.s.exit"), href: "/ielts/vocab" };

  // Every reached step stays mounted (hidden when not current): its answer and result are kept, an answered step shows
  // read-only, and nothing is graded or saved twice when the learner goes back and forward again.
  const renderStep = (step: Step): React.ReactNode => {
    let body: React.ReactNode = null;
    switch (step.kind) {
      case "hook":
        body = <HookStep group={group} locale={locale} onNext={next} />;
        break;
      case "passage":
        body = <PassageStep group={group} locale={locale} onNext={next} />;
        break;
      case "card":
        body = (
          <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{fill(tr("grp.s.wordN"), { i: step.i! + 1, n: group.words.length })}</span>
            <EntryCard word={group.words[step.i!]} locale={locale} />
            <NextRow label={tr("grp.s.next")} onNext={next} />
          </section>
        );
        break;
      case "contrast":
        body = (
          <section className="flex flex-col gap-3 rounded-[20px] border bg-card p-4 sm:p-6">
            <h2 className="text-xl font-bold">{group.contrast?.titleVi ?? tr("grp.s.contrast")}</h2>
            <ul className="flex flex-col gap-2">
              {group.contrast?.rows.map((r) => (
                <li key={r.label} className="flex flex-col gap-0.5 rounded-xl border px-3 py-2.5">
                  <b className="text-primary-text">{r.label}</b>
                  <span>{r.noteVi}</span>
                  {r.exampleEn && <span className="italic text-muted-foreground">{r.exampleEn}</span>}
                </li>
              ))}
            </ul>
            <NextRow label={tr("grp.s.next")} onNext={next} />
          </section>
        );
        break;
      case "match":
        body = <MatchStep key={step.id} id={step.id} group={group} locale={locale} onResult={(ok) => record(step.id, ok)} onNext={next} />;
        break;
      case "fill":
      case "coll":
      case "form":
      case "recall": {
        const mcq = group.exercises[step.kind]!;
        const title = step.kind === "form" ? ((mcq as { kindVi?: string }).kindVi || tr("grp.s.form")) : tr(`grp.s.${step.kind}`);
        body = <McqStep key={step.id} id={step.id} title={title} mcq={mcq} locale={locale} onResult={(ok) => record(step.id, ok)} onNext={next} />;
        break;
      }
      case "listen":
        body = <ListenStep key={step.id} id={step.id} group={group} locale={locale} onResult={(ok) => record(step.id, ok)} onNext={next} />;
        break;
      case "write":
        body = <WriteStep key={step.id} id={step.id} group={group} locale={locale} onNext={next} />;
        break;
      case "done":
        body = <DoneStep group={group} locale={locale} roadNode={roadNode} firstTryCorrect={firstTryCorrect} questions={practiceIds.length} />;
        break;
    }
    return body;
  };

  return (
    <div className="flex min-h-screen flex-col">
      <TakeHeader
        exit={exit}
        below={
          <div className="flex h-1.5 gap-0.5 bg-muted" role="progressbar" aria-valuemin={0} aria-valuemax={steps.length - 1} aria-valuenow={index}>
            {steps.map((s, i) => (
              <button
                key={s.id}
                type="button"
                tabIndex={-1}
                disabled={i > max}
                aria-label={fill(tr("step.goTo"), { n: i + 1 })}
                aria-current={i === index ? "step" : undefined}
                onClick={() => nav.goTo(i)}
                className={cn("relative h-full min-w-0 flex-1 transition-colors before:absolute before:inset-x-0 before:-top-4 before:-bottom-4 before:content-['']", i <= index ? "bg-primary" : i <= max ? "bg-primary/35 hover:bg-primary/60" : "bg-muted")}
              />
            ))}
          </div>
        }
      >
        <span className="min-w-0 flex-1 truncate text-sm font-medium">{locale === "vi" ? group.titleVi : group.titleEn}</span>
        <button type="button" onClick={nav.back} disabled={index === 0} aria-label={tr("step.back")} title="Alt+←" className="flex h-11 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent">
          <ArrowLeft className="size-4" aria-hidden />
          <span className="hidden sm:inline">{tr("step.back")}</span>
        </button>
        <span className="text-sm tabular-nums text-muted-foreground">{index + 1}/{steps.length}</span>
      </TakeHeader>
      <main className={cn("flex flex-1 justify-center px-3 pb-12 pt-4 sm:px-5 sm:pt-8 min-[1440px]:items-center min-[1440px]:pt-8", !nav.ready && "invisible")}>
        <div className="w-full max-w-[720px] min-[1440px]:max-w-[920px]">
          {steps.slice(0, max + 1).map((s, i) => (
            <div key={s.id} hidden={i !== index} data-testid={i === index ? `group-step-${s.kind}` : undefined}>
              {renderStep(s)}
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function NextRow({ label, onNext, disabled }: { label: string; onNext: () => void; disabled?: boolean }) {
  return (
    <div className="flex justify-end">
      <Button size="form" className="rounded-2xl font-bold" disabled={disabled} onClick={onNext} autoFocus>{label}</Button>
    </div>
  );
}

function HookStep({ group, locale, onNext }: { group: GroupDetail; locale: Locale; onNext: () => void }) {
  const tr = (key: string) => t(locale, key);
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <p className="flex flex-wrap items-center gap-2">
        <Chip>{tr(`grp.type.${group.type}`)}</Chip>
        <Chip tone="muted">{fill(tr("grp.level"), { cefr: group.cefr })}</Chip>
        <Chip tone="muted">{fill(tr("grp.words"), { n: group.words.length })}</Chip>
      </p>
      <div>
        <h1 className="text-2xl font-bold">{group.titleVi}</h1>
        <p className="text-muted-foreground">{group.titleEn}</p>
      </div>
      {group.hookVi && (
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("grp.s.hookLabel")}</span>
          <p className="text-[19px] font-semibold leading-7">{group.hookVi}</p>
        </div>
      )}
      <GroupDiagram group={group} locale={locale} />
      {group.linkVi && (
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("grp.s.linkLabel")}</span>
          <p>{group.linkVi}</p>
        </div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-muted-foreground">{groupMeta(locale, group.words.length, group.minutes)}</span>
        <NextRow label={tr("grp.s.start")} onNext={onNext} />
      </div>
    </section>
  );
}

function PassageStep({ group, locale, onNext }: { group: GroupDetail; locale: Locale; onNext: () => void }) {
  const tr = (key: string) => t(locale, key);
  const [open, setOpen] = useState<string | null>(null);
  const [showVi, setShowVi] = useState(false);
  const word = group.words.find((w) => w.lemma === open);
  const plain = group.passage.map((s) => s.text).join("");
  const playAll = useCallback((rate: number) => say(plain, "en-GB", rate), [plain]);
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-bold">{tr("grp.s.passage")}</h2>
        <p className="text-sm text-muted-foreground">{tr("grp.s.passageHint")}</p>
      </div>
      <p className="text-[17px] leading-8" data-testid="passage-text">
        {group.passage.map((seg, i) =>
          seg.lemma ? (
            <button key={i} type="button" onClick={() => setOpen(seg.lemma!)} className="rounded font-bold text-primary-text underline decoration-dotted underline-offset-4 hover:bg-primary/10">
              {seg.text}
            </button>
          ) : (
            <span key={i}>{seg.text}</span>
          ),
        )}
      </p>
      <div className="flex flex-wrap gap-2">
        <AudioBar locale={locale} onPlay={playAll} label={tr("grp.s.listenAll")} className="w-full" />
        <Button variant="card" className="h-11 rounded-2xl" aria-pressed={showVi} onClick={() => setShowVi((v) => !v)}>
          {tr(showVi ? "grp.s.hideVi" : "grp.s.showVi")}
        </Button>
      </div>
      {showVi && <p className="rounded-xl bg-secondary px-3 py-2.5 text-muted-foreground">{group.passageVi}</p>}
      <NextRow label={tr("grp.s.next")} onNext={onNext} />
      <EditDialog open={Boolean(word)} onOpenChange={(o) => !o && setOpen(null)} title={word?.lemma ?? ""} closeLabel={tr("grp.s.close")}>
        {word && (
          <div className="flex flex-col gap-3">
            <EntryCard word={word} locale={locale} compact />
            <Link href={`/ielts/vocab/word/${encodeURIComponent(word.lemma)}`} target="_blank" className="text-sm font-medium text-primary-text underline">{tr("grp.s.open")}</Link>
          </div>
        )}
      </EditDialog>
    </section>
  );
}

function Feedback({ ok, why, answer, locale }: { ok: boolean; why?: string; answer?: string; locale: Locale }) {
  return (
    <div role="status" className={cn("flex flex-col gap-1 rounded-2xl border px-4 py-3", ok ? "border-success/40 bg-success/8" : "border-destructive/40 bg-destructive/6")}>
      <b className={cn("flex items-center gap-1.5", ok ? "text-success" : "text-destructive")}>
        {ok ? <Check className="size-4" aria-hidden /> : <X className="size-4" aria-hidden />}
        {t(locale, ok ? "grp.s.correct" : "grp.s.wrong")}
      </b>
      {!ok && answer && <p className="text-sm">{fill(t(locale, "grp.s.answerIs"), { a: answer })}</p>}
      {why && <p className="text-sm">{why}</p>}
    </div>
  );
}

function McqStep({ id, title, mcq, locale, onResult, onNext }: { id: string; title: string; mcq: { q: string; options: string[]; answer: number; whyVi: string }; locale: Locale; onResult: (ok: boolean) => void; onNext: () => void }) {
  const [picked, setPicked] = useSavedState<number | null>(`pick:${id}`, null, (saved): saved is number => Number.isInteger(saved));
  const answered = picked !== null;
  const pick = (i: number) => {
    if (answered) return;
    setPicked(i);
    onResult(i === mcq.answer);
  };
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</span>
      <p className="text-[19px] font-semibold leading-7">{mcq.q}</p>
      <div className="flex flex-col gap-2">
        {mcq.options.map((o, i) => (
          <button
            key={o}
            type="button"
            disabled={answered}
            onClick={() => pick(i)}
            className={cn(
              "flex min-h-12 items-center gap-3 rounded-2xl border border-input bg-card px-3.5 py-2 text-left hover:bg-muted disabled:cursor-default disabled:hover:bg-card",
              answered && i === mcq.answer && "border-success bg-success/12 disabled:hover:bg-success/12",
              answered && i === picked && i !== mcq.answer && "border-destructive bg-destructive/10 disabled:hover:bg-destructive/10",
            )}
          >
            <kbd className="flex size-6 shrink-0 items-center justify-center rounded-md bg-muted text-xs font-semibold">{i + 1}</kbd>
            <span className="min-w-0 break-words">{o}</span>
          </button>
        ))}
      </div>
      {answered && <Feedback ok={picked === mcq.answer} why={mcq.whyVi} answer={mcq.options[mcq.answer]} locale={locale} />}
      <NextRow label={t(locale, "grp.s.next")} onNext={onNext} disabled={!answered} />
    </section>
  );
}

/** Pairs: the matched ones move to the top, each pair on one numbered row; the rest wait below in their order. Every row is as tall as its taller cell. */
function MatchStep({ id, group, locale, onResult, onNext }: { id: string; group: GroupDetail; locale: Locale; onResult: (ok: boolean) => void; onNext: () => void }) {
  const tr = (key: string) => t(locale, key);
  const { words, definitions, match } = group.match;
  const [selected, setSelected] = useState<number | null>(null);
  const [matched, setMatched] = useSavedState<number[]>(`${id}:matched`, [], (saved): saved is number[] => Array.isArray(saved) && saved.every((w) => Number.isInteger(w) && w >= 0 && w < words.length));
  const [wrong, setWrong] = useState<number | null>(null);
  const [mistake, setMistake] = useSavedState(`${id}:mistake`, false, (saved): saved is boolean => typeof saved === "boolean");
  const complete = matched.length === words.length;
  const usedDefs = new Set(matched.map((w) => match[w]));
  const leftRows = [...matched, ...words.map((_, i) => i).filter((i) => !matched.includes(i))];
  const rightRows = [...matched.map((w) => match[w]), ...definitions.map((_, i) => i).filter((i) => !usedDefs.has(i))];

  useEffect(() => {
    if (complete) onResult(!mistake);
  }, [complete, mistake, onResult]);

  const pickDefinition = (d: number) => {
    if (selected === null || usedDefs.has(d)) return;
    if (match[selected] === d) {
      setMatched([...matched, selected]);
      setSelected(null);
      setWrong(null);
    } else {
      setMistake(true);
      setWrong(d);
    }
  };

  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <div>
        <h2 className="text-xl font-bold">{tr("grp.s.match")}</h2>
        <p className="text-sm text-muted-foreground">{tr("grp.s.matchHint")}</p>
      </div>
      <ul className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-2 sm:grid-cols-[minmax(0,180px)_1fr] sm:gap-3">
        {leftRows.map((word, row) => {
          const done = row < matched.length;
          const definition = rightRows[row];
          return (
            <li key={word} className="contents">
              <button
                type="button"
                disabled={done}
                aria-pressed={selected === word}
                onClick={() => { setSelected(word); setWrong(null); }}
                className={cn("flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left font-semibold", selected === word ? "border-primary bg-primary/10" : "bg-card hover:bg-muted", done && "border-success bg-success/12")}
              >
                {done && <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-xs text-white" aria-hidden>{row + 1}</span>}
                <span className="min-w-0 break-words">{words[word]}</span>
              </button>
              <button
                type="button"
                disabled={done || selected === null}
                onClick={() => pickDefinition(definition)}
                className={cn("flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left text-sm", done ? "border-success bg-success/12" : "bg-card hover:bg-muted", wrong === definition && "border-destructive bg-destructive/10")}
              >
                {done && <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-xs text-white" aria-hidden>{row + 1}</span>}
                <span className="min-w-0 break-words">{definitions[definition]}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <div className="flex min-h-11 items-center justify-between gap-3">
        <p role="status" className={cn("text-sm font-medium", complete ? "text-success" : "text-destructive")}>{complete ? tr("grp.s.matchDone") : wrong !== null ? tr("grp.s.matchWrong") : ""}</p>
        <Button size="form" className="rounded-2xl font-bold" disabled={!complete} onClick={onNext} autoFocus>{tr("grp.s.next")}</Button>
      </div>
    </section>
  );
}

const LISTEN_TRIES = 2;

function ListenStep({ id, group, locale, onResult, onNext }: { id: string; group: GroupDetail; locale: Locale; onResult: (ok: boolean) => void; onNext: () => void }) {
  const tr = (key: string) => t(locale, key);
  const x = group.exercises.listen!;
  const [typed, setTyped] = useSavedState(`${id}:typed`, "", (saved): saved is string => typeof saved === "string");
  const [tries, setTries] = useSavedState(`${id}:tries`, 0, (saved): saved is number => Number.isInteger(saved));
  const [ok, setOk] = useSavedState<boolean | null>(`${id}:ok`, null, (saved): saved is boolean => typeof saved === "boolean");
  const finish = (right: boolean, firstTry: boolean) => {
    setOk(right);
    onResult(right && firstTry);
  };
  // A wrong answer stays editable: the first miss gives a hint, the answer shows after the second.
  const check = () => {
    if (ok !== null || !typed.trim()) return;
    if (normalize(typed) === normalize(x.answer)) return finish(true, tries === 0);
    if (tries + 1 >= LISTEN_TRIES) return finish(false, false);
    setTries(tries + 1);
  };
  const giveUp = () => finish(false, false);
  const play = useCallback((rate: number) => say(x.say, "en-GB", rate), [x.say]);
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("grp.s.listen")}</span>
      <p>{x.hintVi}</p>
      <AudioBar locale={locale} onPlay={play} />
      <input
        autoFocus
        value={typed}
        disabled={ok !== null}
        onChange={(e) => setTyped(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && check()}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        aria-label={tr("grp.s.typeHere")}
        placeholder={tr("grp.s.typeHere")}
        className={cn("h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50", ok === true && "border-success", (ok === false || (ok === null && tries > 0)) && "border-destructive")}
      />
      {ok === null && tries > 0 && <p role="status" className="text-sm font-medium text-destructive">{fill(tr("grp.s.listenHint"), { first: x.answer.charAt(0), n: x.answer.length })}</p>}
      {ok !== null && <Feedback ok={ok} answer={x.answer} locale={locale} />}
      {ok === null ? (
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" className="h-11 rounded-2xl px-4" onClick={giveUp}>{tr("grp.s.skip")}</Button>
          <Button className="h-11 rounded-2xl px-4 font-bold" disabled={!typed.trim()} onClick={check}>{tr(tries > 0 ? "grp.s.retry" : "grp.s.check")}</Button>
        </div>
      ) : (
        <NextRow label={tr("grp.s.next")} onNext={onNext} />
      )}
    </section>
  );
}

function WriteStep({ id, group, locale, onNext }: { id: string; group: GroupDetail; locale: Locale; onNext: () => void }) {
  const tr = (key: string) => t(locale, key);
  const [sentence, setSentence] = useSavedState(`${id}:sentence`, "", (saved): saved is string => typeof saved === "string");
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<GroupSentenceResult | null>(null);
  const check = async () => {
    if (pending || !sentence.trim()) return;
    setPending(true);
    try {
      setResult(await s3Action<GroupSentenceResult>("POST", `/ielts/vocab/groups/${group.slug}/sentence`, { sentence: sentence.trim().slice(0, 300) }));
    } catch {
      setResult({ status: "error", used: [] });
    } finally {
      setPending(false);
    }
  };
  const good = result?.status === "done" && result.grammarOk;
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("grp.s.write")}</span>
      <p className="text-[19px] font-semibold leading-7">{group.exercises.write?.promptVi}</p>
      <p className="flex flex-wrap gap-1.5">{group.words.map((w) => <span key={w.id} className="rounded-full bg-muted px-2.5 py-0.5 text-sm">{w.lemma}</span>)}</p>
      <textarea
        autoFocus
        value={sentence}
        maxLength={300}
        onChange={(e) => { setSentence(e.target.value); setResult(null); }}
        aria-label={tr("grp.s.writeBox")}
        className="min-h-28 w-full field-sizing-content rounded-2xl border border-input bg-card p-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
      />
      {result?.status === "few" && <p role="status" className="text-sm text-destructive">{fill(tr("grp.s.writeFew"), { n: result.used.length })}</p>}
      {result?.status === "done" && (
        <div role="status" className={cn("rounded-2xl border px-4 py-3 text-sm", good ? "border-success/40 bg-success/8" : "border-amber-500/50 bg-amber-500/10")}>
          <b>{tr(good ? "grp.s.writeOk" : "grp.s.writeFix")}</b> · {fill(tr("grp.s.writeUsed"), { words: result.used.join(", ") })}
          {result.noteVi && <p className="mt-1">{result.noteVi}</p>}
        </div>
      )}
      {result && ["unavailable", "quota", "timeout", "error"].includes(result.status) && <p role="status" className="text-sm text-muted-foreground">{tr("grp.s.writeNoAi")}</p>}
      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="ghost" className="h-11 rounded-2xl px-4" onClick={onNext}>{tr("grp.s.skip")}</Button>
        {result?.status === "done" ? (
          <Button className="h-11 rounded-2xl px-4 font-bold" onClick={onNext}>{tr("grp.s.next")}</Button>
        ) : (
          <Button className="h-11 rounded-2xl px-4 font-bold" disabled={pending || !sentence.trim()} onClick={check}>
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {tr(pending ? "grp.s.checking" : "grp.s.check")}
          </Button>
        )}
      </div>
    </section>
  );
}

function DoneStep({ group, locale, roadNode, firstTryCorrect, questions }: { group: GroupDetail; locale: Locale; roadNode: string | null; firstTryCorrect: number; questions: number }) {
  const tr = (key: string) => t(locale, key);
  const [state, setState] = useState<"saving" | "done" | "failed">("saving");
  const [done, setDone] = useState<GroupDone | null>(null);
  const started = useRef(false);
  const scope = useSavedScope();

  const save = useCallback(() => {
    setState("saving");
    s3Action<GroupDone>("POST", `/ielts/vocab/groups/${group.slug}/complete`, { firstTryCorrect, questions }, "/ielts/vocab")
      .then((r) => { setDone(r); setState("done"); clearSaved(scope); })
      .catch(() => setState("failed"));
  }, [group.slug, firstTryCorrect, questions, scope]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    save();
  }, [save]);

  const accuracy = questions ? Math.round((firstTryCorrect / questions) * 100) : 100;
  const stats: [string | number, string][] = [
    [done?.newWords ?? group.words.length, "grp.s.statNew"],
    [`${accuracy}%`, "grp.s.statAccuracy"],
    [done?.cards ?? group.words.length * 2, "grp.s.statCards"],
  ];
  const buttonBase = "inline-flex h-12 items-center rounded-2xl px-5 text-sm font-medium";
  return (
    <section className="flex flex-col gap-4 rounded-[20px] border bg-card px-4 py-7 text-center sm:px-6">
      <h2 className="text-[22px] font-bold">{tr("grp.s.doneTitle")}</h2>
      <p className="text-muted-foreground">{locale === "vi" ? group.titleVi : group.titleEn}</p>
      {state === "saving" && <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground"><Loader2 className="size-4 animate-spin" aria-hidden />{tr("grp.s.saving")}</p>}
      {state === "failed" && (
        <div className="flex flex-col items-center gap-2">
          <p className="text-sm text-destructive">{tr("grp.s.saveFailed")}</p>
          <Button variant="card" className="h-11 rounded-2xl px-5" onClick={save}>{tr("grp.s.retry")}</Button>
        </div>
      )}
      {done && done.xp > 0 && <p className="text-[22px] font-bold text-primary-text">{fill(tr("grp.s.xp"), { n: done.xp })}</p>}
      <div className="grid grid-cols-3 gap-2 sm:gap-3">
        {stats.map(([value, key]) => (
          <div key={key} className="flex flex-col items-center rounded-xl bg-secondary p-3">
            <b className="text-lg tabular-nums sm:text-[22px]">{value}</b>
            <span className="text-xs text-muted-foreground">{tr(key)}</span>
          </div>
        ))}
      </div>
      <p className="flex flex-wrap justify-center gap-1.5">
        {group.words.map((w) => (
          <Link key={w.id} href={`/ielts/vocab/word/${encodeURIComponent(w.lemma)}`} target="_blank" className="rounded-full border px-2.5 py-0.5 text-sm hover:bg-muted">{w.lemma}</Link>
        ))}
      </p>
      {state === "done" && roadNode && <RoadFinish node={roadNode} locale={locale} title={locale === "vi" ? group.titleVi : group.titleEn} className="border-t pt-4" />}
      {state === "done" && !roadNode && (
        <div className="flex flex-wrap justify-center gap-2">
          <Link href="/ielts/vocab" className={cn(buttonBase, "border border-input bg-card hover:bg-muted")}>{tr("grp.s.toVocab")}</Link>
          {done?.nextSlug ? (
            <Link href={`/ielts/vocab/group/${done.nextSlug}`} className={cn(buttonBase, "bg-primary font-bold text-primary-foreground hover:bg-primary/85")}>{tr("grp.s.nextGroup")}</Link>
          ) : (
            <span className="self-center text-sm text-muted-foreground">{tr("grp.s.noNext")}</span>
          )}
        </div>
      )}
    </section>
  );
}
