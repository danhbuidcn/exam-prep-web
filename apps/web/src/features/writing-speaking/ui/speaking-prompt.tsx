"use client";

import { Play, User } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import type { SpeakingTaking } from "../model/writing-speaking-types";
import type { SpeakingSession } from "../model/use-speaking-session";
import { ImpromptuHints } from "./impromptu-hints";
import { outlineBtn } from "./writing-speaking-header";

export function SpeakingPrompt({
  session,
  data,
  impromptu,
  showHints,
  hintLine,
  locale,
}: {
  session: SpeakingSession;
  data: SpeakingTaking;
  impromptu: boolean;
  showHints: boolean;
  hintLine: string;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const { q, ttsError, speak } = session;
  return (
    <section aria-label={tr("writingSpeaking.examiner")} className="space-y-4">
      {!impromptu && q.intro && (
        <div className="flex items-start gap-3">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-muted">
            <User className="size-4" aria-hidden />
          </span>
          <div>
            <p className="text-xs text-muted-foreground">{tr("writingSpeaking.examiner")}</p>
            <p className="text-[15px]">{q.intro}</p>
          </div>
        </div>
      )}
      {impromptu && (
        <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">
          Part {q.part}
          {data.category ? ` · ${tr(`writingSpeaking.cat.${data.category}`)}` : ""}
        </span>
      )}
      {ttsError && !impromptu && (
        <p role="alert" className="rounded-xl bg-warning/10 px-3 py-2 text-sm text-warning">
          {tr("writingSpeaking.ttsErr")}
        </p>
      )}
      {q.cue ? (
        <div className="rounded-2xl border bg-card p-4 sm:p-5">
          <p className="text-lg font-semibold">{q.cue.title}</p>
          <p className="mt-2 text-sm text-muted-foreground">{tr("writingSpeaking.youShouldSay")}</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {q.cue.bullets.map((b) => (
              <li key={b}>{b}</li>
            ))}
          </ul>
        </div>
      ) : (
        <>
          {q.topic && !impromptu && <span className="inline-flex rounded-full border px-3 py-1 text-xs font-medium">{q.topic}</span>}
          <p className="text-xl font-semibold leading-snug sm:text-2xl">{q.text}</p>
        </>
      )}
      {!impromptu && (
        <button type="button" className={outlineBtn} onClick={() => speak(q.cue ? q.cue.title : q.text)}>
          <Play className="size-4" aria-hidden />
          {tr("writingSpeaking.listen")}
        </button>
      )}
      {impromptu && data.toolkit && (
        <ImpromptuHints toolkit={data.toolkit} part={q.part} initiallyOpen={showHints} hintLine={hintLine} locale={locale} />
      )}
    </section>
  );
}
