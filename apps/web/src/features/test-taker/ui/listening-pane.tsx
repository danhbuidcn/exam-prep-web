"use client";

import { useState } from "react";
import type { TestSection } from "@exam-prep/shared";
import { Button } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { Narrator } from "./narrator";

export const STICKY_PANE = "lg:sticky lg:top-[4.5rem] lg:h-[calc(100vh-9rem)] lg:overflow-y-auto lg:overscroll-contain lg:pb-10 lg:pr-3";

export function ListeningPane({
  section,
  locale,
  exam,
  canTranscript,
}: {
  section: TestSection;
  locale: Locale;
  exam: boolean;
  canTranscript: boolean;
}) {
  const tr = (key: string) => t(locale, key);
  const [showTranscript, setShowTranscript] = useState(canTranscript);
  return (
    <div className={cn("space-y-4 lg:self-start", STICKY_PANE)}>
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border bg-card p-4">
        <Narrator section={section} locale={locale} once={exam} />
        {canTranscript && (
          <Button type="button" variant="ghost" onClick={() => setShowTranscript((v) => !v)}>
            {tr(showTranscript ? "ieltsHideTranscript" : "ieltsTranscript")}
          </Button>
        )}
      </div>
      {showTranscript && (
        <ul className="space-y-2 rounded-2xl border bg-card p-4 text-sm">
          {section.transcript?.map((line, i) => (
            <li key={i}>
              <span className="mr-2 font-semibold">{line.speaker}</span>
              {line.text}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
