"use client";

import { useState, useTransition } from "react";
import { Segmented } from "@/shared/ui";
import { fill, cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { gradePastedAction, sampleAction, type GradeOutcome, type SampleOutcome } from "../api/writing-tools-actions";
import { Grade, Sample } from "./tool-results";

const MIN_WORDS = 125;
const MIN_PROMPT = 10;
const box =
  "w-full rounded-2xl border border-input bg-card px-4 py-3 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";
const words = (s: string) => (s.match(/\S+/g) ?? []).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

function problem(tr: (k: string) => string, status: string, wordCount?: number): string {
  if (status === "too_short") return fill(tr("s6.tools.tooShort"), { n: wordCount ?? 0, min: MIN_WORDS });
  if (status === "quota") return tr("s6.tools.quota");
  if (status === "unavailable") return tr("s6.tools.noAi");
  return tr("s6.tools.failed");
}
export function WritingTools({ locale, initialTab }: { locale: Locale; initialTab: "grade" | "sample" }) {
  const tr = (key: string) => t(locale, key);
  const [tab, setTab] = useState(initialTab);
  const [prompt, setPrompt] = useState("");
  const [essay, setEssay] = useState("");
  const [idea, setIdea] = useState("");
  const [band, setBand] = useState<7 | 8 | 9>(7);
  const [pending, start] = useTransition();
  const [graded, setGraded] = useState<GradeOutcome | null>(null);
  const [sample, setSample] = useState<{ band: number; outcome: SampleOutcome } | null>(null);

  const count = words(essay);
  const canGrade = count >= MIN_WORDS && !pending;
  const canSample = prompt.trim().length >= MIN_PROMPT && !pending;

  const grade = () => start(async () => setGraded(await gradePastedAction(prompt, essay)));
  const write = () => start(async () => setSample({ band, outcome: await sampleAction(prompt, band, idea) }));

  return (
    <div className="space-y-4">
      <Segmented
        value={tab}
        label={tr("toolsTitle")}
        onChange={setTab}
        options={[
          ["grade", tr("s6.tools.tabGrade")],
          ["sample", tr("s6.tools.tabSample")],
        ]}
      />
      <label className="block space-y-1 text-sm font-medium">
        {tab === "grade" ? tr("s6.tools.promptOptional") : tr("s6.tools.prompt")}
        <textarea
          className={`${box} min-h-24 field-sizing-content`}
          rows={3}
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={tr("s6.tools.promptPlaceholder")}
        />
      </label>

      {tab === "grade" ? (
        <>
          <label className="block space-y-1 text-sm font-medium">
            {tr("s6.tools.essay")}
            <textarea
              className={`${box} min-h-60 field-sizing-content`}
              rows={10}
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              placeholder={tr("s6.tools.essayPlaceholder")}
            />
          </label>
          <div className="flex items-center justify-between gap-3">
            <span className={cn("text-sm", count < MIN_WORDS ? "text-warning" : "text-muted-foreground")}>
              {count < MIN_WORDS ? fill(tr("s6.tools.tooShortLive"), { n: count, min: MIN_WORDS }) : `${count} ${tr("s6.tools.words")}`}
            </span>
            <button
              type="button"
              onClick={grade}
              disabled={!canGrade}
              className="min-h-11 rounded-full bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-50"
            >
              {pending ? tr("s6.tools.grading") : tr("s6.tools.gradeBtn")}
            </button>
          </div>
          {graded &&
            !pending &&
            (graded.status === "done" ? (
              <Grade tr={tr} outcome={graded.result} />
            ) : (
              <p role="alert" className="rounded-xl bg-warning/10 p-3 text-sm text-warning">
                {problem(tr, graded.status, "wordCount" in graded ? graded.wordCount : undefined)}
              </p>
            ))}
        </>
      ) : (
        <>
          <label className="block space-y-1 text-sm font-medium">
            {tr("s6.tools.idea")}
            <textarea className={`${box} min-h-16 field-sizing-content`} rows={2} value={idea} onChange={(e) => setIdea(e.target.value)} />
          </label>
          <div className="space-y-1 text-sm font-medium">
            {tr("s6.tools.band")}
            <div>
              <Segmented
                value={String(band) as "7" | "8" | "9"}
                label={tr("s6.tools.band")}
                onChange={(v) => setBand(Number(v) as 7 | 8 | 9)}
                options={[
                  ["9", "9.0"],
                  ["8", "8.0"],
                  ["7", "7.0"],
                ]}
              />
            </div>
            <p className="font-normal text-muted-foreground">{tr("s6.tools.bandHint")}</p>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={write}
              disabled={!canSample}
              className="min-h-11 rounded-full bg-primary px-6 font-semibold text-primary-foreground disabled:opacity-50"
            >
              {pending ? tr("s6.tools.writing2") : tr("s6.tools.sampleBtn")}
            </button>
          </div>
          {sample &&
            !pending &&
            (sample.outcome.status === "done" ? (
              <Sample tr={tr} band={sample.band} sample={sample.outcome.result} />
            ) : (
              <p role="alert" className="rounded-xl bg-warning/10 p-3 text-sm text-warning">
                {problem(tr, sample.outcome.status)}
              </p>
            ))}
        </>
      )}
    </div>
  );
}
