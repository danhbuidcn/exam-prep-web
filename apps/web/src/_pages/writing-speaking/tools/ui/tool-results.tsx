import type { GradedPaste, SampleResult } from "@exam-prep/core";
import { fill, cn } from "@/shared/lib";

const CRITERIA = ["task", "coherence", "lexical", "grammar"] as const;
const ANALYSIS = ["structure", "vocab", "grammar", "cohesion"] as const;

export function Grade({ tr, outcome }: { tr: (k: string) => string; outcome: GradedPaste }) {
  return (
    <section className="space-y-4 rounded-3xl border bg-card p-5" aria-label={tr("s6.tools.result")}>
      <p className="text-3xl font-bold">
        {tr("s6.tools.overall")} <span data-testid="overall-band">{outcome.bands.overall?.toFixed(1)}</span>
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {CRITERIA.map((key) => (
          <li key={key} className="rounded-2xl bg-muted/50 p-3 text-sm">
            <b>
              {tr(`s6.tools.c.${key}`)} · {outcome.bands[key].toFixed(1)}
            </b>
            <p className="mt-1 text-muted-foreground">{outcome.criteria_comments[key]}</p>
          </li>
        ))}
      </ul>
      <div>
        <h3 className="font-semibold">{tr("s6.tools.improve")}</h3>
        <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
          {outcome.improvement.map((i) => (
            <li key={i.title} className={cn(i.priority && "font-medium")}>
              <b>{i.title}</b> — {i.detail}
            </li>
          ))}
        </ul>
      </div>
      {outcome.issues.length > 0 && (
        <div>
          <h3 className="font-semibold">{tr("s6.tools.issues")}</h3>
          <ul className="mt-1 space-y-2 text-sm">
            {outcome.issues.map((i) => (
              <li key={i.id} className="rounded-xl border p-3">
                <q>{i.quote}</q> → <b>{i.fix}</b>
                <p className="text-muted-foreground">{i.why}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

export function Sample({ tr, band, sample }: { tr: (k: string) => string; band: number; sample: SampleResult }) {
  return (
    <section className="space-y-4 rounded-3xl border bg-card p-5" aria-label={tr("s6.tools.result")}>
      <h2 className="text-lg font-semibold">
        {fill(tr("s6.tools.sampleTitle"), { band: band.toFixed(1) })} · {sample.wordCount} {tr("s6.tools.words")}
      </h2>
      <div className="space-y-3 whitespace-pre-line leading-relaxed">{sample.text}</div>
      <h3 className="font-semibold">{tr("s6.tools.whatMakes")}</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {ANALYSIS.map((key) =>
          sample.analysis[key].length ? (
            <div key={key} className="rounded-2xl bg-muted/50 p-3 text-sm">
              <b>{tr(`s6.tools.a.${key}`)}</b>
              <ul className="mt-1 space-y-1">
                {sample.analysis[key].map((n) => (
                  <li key={n.quote}>
                    <q>{n.quote}</q> <span className="text-muted-foreground">{n.note}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
      </div>
      <p className="rounded-xl bg-warning/10 p-3 text-sm text-warning">{tr("s6.tools.dontMemorise")}</p>
    </section>
  );
}
