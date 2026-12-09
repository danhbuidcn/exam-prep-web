"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Volume2, X } from "lucide-react";
import { matchesForm, quizRound, type IrregularVerb } from "@exam-prep/core/src/study/irregular-verbs";
import { RetryBox, useRetry } from "@/components/take/retry";
import { Button } from "@/components/ui/button";
import { say } from "@/components/vocab/parts";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

const ROUND = 10;
const box =
  "h-12 w-full rounded-2xl border border-input bg-background px-4 text-base outline-none focus-visible:ring-2 focus-visible:ring-ring/50";
const shown = (form: string) => form.replace(/\//g, " / ");

export function VerbQuiz({
  pool,
  locale,
  onKnown,
  onDone,
}: {
  pool: IrregularVerb[];
  locale: Locale;
  onKnown: (base: string) => void;
  onDone: () => void;
}) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const [seed, setSeed] = useState(0);
  const round = useMemo(() => quizRound(pool, Math.min(ROUND, pool.length)), [pool, seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [at, setAt] = useState(0);
  const [past, setPast] = useState("");
  const [pp, setPp] = useState("");
  const [firstOk, setFirstOk] = useState<boolean[]>([]);
  const retry = useRetry(`${seed}:${at}`);
  const pastRef = useRef<HTMLInputElement>(null);
  const v = round[at];

  if (!v) {
    const right = firstOk.filter(Boolean).length;
    return (
      <section className="flex flex-col items-center gap-4 rounded-[20px] border bg-card p-6 text-center" data-testid="iv-summary">
        <h2 className="text-lg font-semibold">{tr("iv.quizDone")}</h2>
        <p className="text-[28px] font-bold">{tr("iv.score", { x: right, n: round.length })}</p>
        <div className="flex flex-wrap justify-center gap-2">
          <Button variant="outline" className="h-11 rounded-2xl px-5" onClick={onDone}>
            {tr("iv.backToTable")}
          </Button>
          <Button
            className="h-11 rounded-2xl px-5 font-bold"
            onClick={() => {
              setSeed(seed + 1);
              setAt(0);
              setFirstOk([]);
              setPast("");
              setPp("");
            }}
          >
            {tr("iv.again")}
          </Button>
        </div>
      </section>
    );
  }

  const answered = firstOk.length > at;
  const editing = !answered || retry.state === "again";
  const ok = (firstOk[at] ?? false) || retry.state === "late";
  const check = () => {
    if (!past.trim() || !pp.trim()) return;
    const right = matchesForm(past, v.past) && matchesForm(pp, v.pp);
    if (!answered) {
      setFirstOk([...firstOk, right]);
      retry.first(right);
      if (right) onKnown(v.base);
    } else if (retry.state === "again") retry.second(right);
  };
  const next = () => {
    setAt(at + 1);
    setPast("");
    setPp("");
    setTimeout(() => pastRef.current?.focus());
  };
  const again = () => {
    retry.again();
    setPast("");
    setPp("");
    setTimeout(() => pastRef.current?.focus());
  };
  const onKey = (ev: React.KeyboardEvent) => {
    if (ev.key !== "Enter") return;
    ev.preventDefault();
    if (editing) check();
    else if (retry.open) next();
  };

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
      <section className="flex flex-col gap-4 rounded-[20px] border bg-card p-4 sm:p-6" onKeyDown={onKey} data-testid="iv-quiz">
        <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
          <span>{tr("iv.quizOf", { x: at + 1, n: round.length })}</span>
          <span className="h-2 w-40 overflow-hidden rounded-full bg-muted" aria-hidden>
            <i className="block h-full rounded-full bg-primary" style={{ width: `${(at / round.length) * 100}%` }} />
          </span>
        </div>
        <div className="flex items-center gap-3">
          <p className="text-[26px] font-bold leading-8">{v.base}</p>
          <button
            type="button"
            onClick={() => say(v.base, "en-GB")}
            aria-label={`${tr("iv.listen")} ${v.base}`}
            className="flex size-10 items-center justify-center rounded-full text-primary-text hover:bg-muted"
          >
            <Volume2 className="size-5" aria-hidden />
          </button>
        </div>
        <p className="-mt-2 text-muted-foreground">{v.vi}</p>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {tr("iv.v2")}
            <input
              ref={pastRef}
              autoFocus
              value={past}
              onChange={(e) => setPast(e.target.value)}
              disabled={!editing}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className={cn(box, !editing && (matchesForm(past, v.past) ? "border-success" : "border-destructive"))}
            />
          </label>
          <label className="flex flex-col gap-1.5 text-sm font-medium">
            {tr("iv.v3")}
            <input
              value={pp}
              onChange={(e) => setPp(e.target.value)}
              disabled={!editing}
              autoComplete="off"
              autoCapitalize="off"
              spellCheck={false}
              className={cn(box, !editing && (matchesForm(pp, v.pp) ? "border-success" : "border-destructive"))}
            />
          </label>
        </div>
        {retry.state === "wrong" && <RetryBox locale={locale} onAgain={again} onShow={retry.show} />}
        {answered && retry.open && (
          <div
            role="status"
            className={cn(
              "flex flex-col gap-1 rounded-2xl border px-4 py-3",
              ok ? "border-success/40 bg-success/8" : "border-destructive/40 bg-destructive/6",
            )}
          >
            <b className={ok ? "text-success" : "text-destructive"}>{tr(ok ? "iv.right" : "iv.wrong")}</b>
            <p>
              {v.base} – {shown(v.past)} – {shown(v.pp)}
            </p>
            {retry.state === "late" && <p className="text-sm text-muted-foreground">{tr("retry.late")}</p>}
          </div>
        )}
        <div className="flex justify-end">
          {editing ? (
            <Button className="h-11 rounded-2xl px-6 font-bold" disabled={!past.trim() || !pp.trim()} onClick={check}>
              {tr("iv.check")}
            </Button>
          ) : retry.open ? (
            <Button className="h-11 rounded-2xl px-6 font-bold" autoFocus onClick={next}>
              {tr(at + 1 >= round.length ? "iv.toSummary" : "iv.next")}
            </Button>
          ) : null}
        </div>
      </section>
      <aside className="flex flex-col gap-1 rounded-[20px] border bg-card p-3" aria-label={tr("iv.round")}>
        <h2 className="px-2 pb-1 pt-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tr("iv.round")}</h2>
        <ol className="flex flex-col">
          {round.map((r, i) => (
            <li
              key={r.base}
              className={cn("flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm", i === at && "bg-primary/10 font-semibold")}
            >
              <span className="w-5 text-right text-xs tabular-nums text-muted-foreground">{i + 1}</span>
              <span className="min-w-0 flex-1 truncate">
                {i < at || (i === at && answered && retry.open) ? `${r.base} – ${shown(r.past)} – ${shown(r.pp)}` : r.base}
              </span>
              {firstOk[i] === true && <Check className="size-4 text-success" aria-label={tr("iv.right")} />}
              {firstOk[i] === false && <X className="size-4 text-destructive" aria-label={tr("iv.wrong")} />}
            </li>
          ))}
        </ol>
      </aside>
    </div>
  );
}
