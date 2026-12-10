"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { bandForRawScore, roundBand, speakingBand, writingBand } from "@exam-prep/core/src/modules/mock-test/domain/scoring/bands";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

function parseBand(text: string): number | null {
  const n = Number(text.replace(",", "."));
  return text.trim() !== "" && n >= 1 && n <= 9 && Number.isInteger(n * 2) ? n : null;
}
const parseRaw = (text: string) => (/^\d{1,2}$/.test(text.trim()) && Number(text) <= 40 ? Number(text) : null);
const fmt = (n: number) => n.toFixed(1);

const field =
  "h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

function Card({
  title,
  onReset,
  resetLabel,
  children,
}: {
  title: string;
  onReset: () => void;
  resetLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-3xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{title}</h3>
        <button type="button" onClick={onReset} className="flex h-9 items-center gap-1 rounded-full border px-3 text-sm font-medium">
          <RotateCcw className="size-3.5" aria-hidden />
          {resetLabel}
        </button>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      <input className={field} inputMode="decimal" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

const Result = ({ children, error }: { children: React.ReactNode; error?: boolean }) => (
  <p aria-live="polite" className={cn("rounded-2xl bg-muted px-4 py-3 text-base", error ? "text-destructive" : "font-medium")}>
    {children}
  </p>
);

export function BandCalculators({ locale }: { locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const reset = tr("bandReset");
  const range = tr("bandRange");
  const missing = (k: number, n: number) => fill(tr("bandPlaceholder"), { k, n });

  const [total, setTotal] = useState(["", "", "", ""]);
  const [listening, setListening] = useState("");
  const [readingRaw, setReadingRaw] = useState("");
  const [module, setModule] = useState<"academic" | "general">("academic");
  const [writing, setWriting] = useState(["", ""]);
  const [speaking, setSpeaking] = useState(["", "", "", ""]);
  const set = (list: string[], setList: (v: string[]) => void, i: number) => (v: string) => setList(list.map((x, j) => (j === i ? v : x)));

  const totals = total.map(parseBand);
  const totalDone = totals.filter((x) => x !== null) as number[];
  const mean = totalDone.reduce((a, b) => a + b, 0) / 4;
  const writingDone = writing.map(parseBand);
  const speakingDone = speaking.map(parseBand);
  const lRaw = parseRaw(listening);
  const rRaw = parseRaw(readingRaw);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <Card title={tr("bandTotal")} resetLabel={reset} onReset={() => setTotal(["", "", "", ""])}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["bandL", "bandR", "bandW", "bandS"] as const).map((key, i) => (
            <Field key={key} label={tr(key)} value={total[i]} placeholder={range} onChange={set(total, setTotal, i)} />
          ))}
        </div>
        <Result>
          {totalDone.length === 4
            ? fill(tr("bandMean"), { mean: Number(mean.toFixed(3)).toString(), band: fmt(roundBand(mean)) })
            : missing(totalDone.length, 4)}
        </Result>
      </Card>

      <Card title={tr("ieltsListening")} resetLabel={reset} onReset={() => setListening("")}>
        <Field label={tr("bandRaw")} value={listening} placeholder={tr("bandRaw0")} onChange={setListening} />
        {listening && lRaw === null ? (
          <Result error>{tr("bandRawError")}</Result>
        ) : (
          <Result>
            {lRaw === null
              ? missing(0, 1)
              : fill(tr("bandScoreOf"), {
                  raw: lRaw,
                  band: (() => {
                    const b = bandForRawScore("listening", null, lRaw);
                    return b.isFloor ? `≤ ${fmt(b.band)}` : fmt(b.band);
                  })(),
                })}
          </Result>
        )}
      </Card>

      <Card
        title={tr("ieltsReading")}
        resetLabel={reset}
        onReset={() => {
          setReadingRaw("");
          setModule("academic");
        }}
      >
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1 text-sm font-medium">
            {tr("bandType")}
            <div className="flex gap-1 rounded-2xl bg-muted p-1" role="group">
              {(["academic", "general"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={module === m}
                  onClick={() => setModule(m)}
                  className={cn(
                    "h-10 flex-1 rounded-xl px-2 text-sm",
                    module === m ? "bg-card font-semibold text-primary-text shadow-sm" : "text-muted-foreground",
                  )}
                >
                  {tr(m === "academic" ? "ieltsAcademic" : "ieltsGeneral")}
                </button>
              ))}
            </div>
          </div>
          <Field label={tr("bandRaw")} value={readingRaw} placeholder={tr("bandRaw0")} onChange={setReadingRaw} />
        </div>
        {readingRaw && rRaw === null ? (
          <Result error>{tr("bandRawError")}</Result>
        ) : (
          <Result>
            {rRaw === null
              ? missing(0, 1)
              : (() => {
                  const show = (m: "academic" | "general") => {
                    const b = bandForRawScore("reading", m, rRaw);
                    return b.isFloor ? `≤ ${fmt(b.band)}` : fmt(b.band);
                  };
                  return `${rRaw}/40 → ${module === "academic" ? `Academic ${show("academic")}` : `General ${show("general")}`}`;
                })()}
          </Result>
        )}
      </Card>

      <Card title={tr("ieltsWriting")} resetLabel={reset} onReset={() => setWriting(["", ""])}>
        <div className="grid grid-cols-2 gap-3">
          {[1, 2].map((n, i) => (
            <Field
              key={n}
              label={fill(tr("bandTask"), { n })}
              value={writing[i]}
              placeholder={range}
              onChange={set(writing, setWriting, i)}
            />
          ))}
        </div>
        <Result>
          {writingDone.every((x) => x !== null)
            ? `Band ${fmt(writingBand(writingDone[0]!, writingDone[1]!))}`
            : missing(writingDone.filter((x) => x !== null).length, 2)}
        </Result>
      </Card>

      <Card title={tr("ieltsSpeaking")} resetLabel={reset} onReset={() => setSpeaking(["", "", "", ""])}>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(["bandFluency", "bandLexical", "bandGrammar", "bandPron"] as const).map((key, i) => (
            <Field key={key} label={tr(key)} value={speaking[i]} placeholder={range} onChange={set(speaking, setSpeaking, i)} />
          ))}
        </div>
        <Result>
          {speakingDone.every((x) => x !== null)
            ? `Band ${fmt(speakingBand(speakingDone as number[]))}`
            : missing(speakingDone.filter((x) => x !== null).length, 4)}
        </Result>
      </Card>
    </div>
  );
}
