"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { IRREGULAR_VERBS, VERB_PATTERNS, type VerbPattern } from "@exam-prep/core/src/modules/vocabulary/domain/irregular-verbs";
import { Button } from "@/shared/ui";
import { Segmented } from "@/shared/ui";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { useKnownVerbs } from "../model/known-verbs";
import { VerbQuiz } from "./verb-quiz";
import { VerbTable } from "./verb-table";

type Filter = "all" | VerbPattern;

export function VerbsPage({ locale, userId }: { locale: Locale; userId: string }) {
  const tr = (key: string, vars?: Record<string, string | number>) => (vars ? fill(t(locale, key), vars) : t(locale, key));
  const [mode, setMode] = useState<"table" | "quiz">("table");
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");
  const { known, add } = useKnownVerbs(userId);
  const query = q.trim().toLowerCase();
  const pool = useMemo(
    () =>
      IRREGULAR_VERBS.filter(
        (v) =>
          (filter === "all" || v.pattern === filter) &&
          (!query || [v.base, v.past, v.pp, v.vi].some((f) => f.toLowerCase().includes(query))),
      ),
    [filter, query],
  );
  const groups = VERB_PATTERNS.map((p) => [p, pool.filter((v) => v.pattern === p)] as const).filter(([, vs]) => vs.length > 0) as [
    VerbPattern,
    typeof pool,
  ][];

  return (
    <div className="flex flex-col gap-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{tr("nav.irregular-verbs")}</h1>
          <p className="text-sm text-muted-foreground">{tr("irregularVerbs.sub", { n: IRREGULAR_VERBS.length, k: known.size })}</p>
        </div>
        <Segmented
          label={tr("irregularVerbs.mode")}
          value={mode}
          onChange={setMode}
          options={[
            ["table", tr("irregularVerbs.table")],
            ["quiz", tr("irregularVerbs.quiz")],
          ]}
        />
      </header>
      <div className="flex flex-wrap items-center gap-3">
        <div className="max-w-full overflow-x-auto scroll-fade-x">
          <Segmented
            label={tr("irregularVerbs.filter")}
            value={filter}
            onChange={setFilter}
            options={[
              ["all", tr("irregularVerbs.all")],
              ...VERB_PATTERNS.map((p) => [p, tr(`irregularVerbs.short.${p}`)] as [Filter, string]),
            ]}
          />
        </div>
        {mode === "table" && (
          <label className="relative min-w-56 flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={tr("irregularVerbs.search")}
              aria-label={tr("irregularVerbs.search")}
              className="h-11 w-full rounded-full border border-input bg-card pl-10 pr-4 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            />
          </label>
        )}
      </div>
      {mode === "quiz" ? (
        pool.length ? (
          <VerbQuiz key={filter} pool={pool} locale={locale} onKnown={add} onDone={() => setMode("table")} />
        ) : null
      ) : groups.length ? (
        <>
          <VerbTable groups={groups} known={known} locale={locale} />
          <div className="flex justify-center">
            <Button className="h-11 rounded-2xl px-6 font-bold" onClick={() => setMode("quiz")}>
              {tr("irregularVerbs.quizCta", { n: Math.min(10, pool.length) })}
            </Button>
          </div>
        </>
      ) : (
        <p className="rounded-[20px] border bg-card p-6 text-center text-muted-foreground">{tr("irregularVerbs.empty")}</p>
      )}
    </div>
  );
}
