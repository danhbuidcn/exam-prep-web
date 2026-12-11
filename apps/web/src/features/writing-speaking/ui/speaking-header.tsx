"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { Check, History } from "lucide-react";
import { Button } from "@/shared/ui";
import { cn, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { SpeakingSession } from "../model/use-speaking-session";
import { HeaderTabs, WsHeader } from "./writing-speaking-header";

function QuestionDots({ session, locale }: { session: SpeakingSession; locale: Locale }) {
  const { qs, q, done } = session;
  const inPart = qs.filter((x) => x.part === q.part);
  const label = t(locale, "writingSpeaking.qOf");
  return (
    <nav aria-label={label} className="flex items-center gap-3 border-t px-3 py-2 sm:px-6">
      <span className="text-sm font-medium tabular-nums">{fill(label, { a: inPart.indexOf(q) + 1, b: inPart.length })}</span>
      <span className="flex gap-1">
        {inPart.map((x, k) => (
          <span
            key={x.index}
            aria-current={x === q ? "step" : undefined}
            className={cn(
              "grid size-7 place-items-center rounded-full text-xs font-medium",
              x === q
                ? "bg-primary text-primary-foreground"
                : done.has(x.index)
                  ? "bg-primary/15 text-primary-text"
                  : "bg-muted text-muted-foreground",
            )}
          >
            {k + 1}
          </span>
        ))}
      </span>
    </nav>
  );
}

export function SpeakingHeader({
  session,
  parts,
  title,
  exitLabel,
  wide,
  onExit,
  impromptu,
  settingsSlot,
  locale,
}: {
  session: SpeakingSession;
  parts: number[];
  title: string;
  exitLabel: string;
  wide: boolean;
  onExit: () => void;
  impromptu: boolean;
  settingsSlot?: ReactNode;
  locale: Locale;
}) {
  const tr = (key: string) => t(locale, key);
  const { qs, q, done, finishing, recorder, finish } = session;
  const partDone = (p: number) => qs.filter((x) => x.part === p).every((x) => done.has(x.index));
  return (
    <WsHeader
      exit={{ label: exitLabel, onClick: onExit, wide }}
      title={title}
      below={q.part !== 2 ? <QuestionDots session={session} locale={locale} /> : null}
    >
      {impromptu ? (
        <>
          <Link
            href="/ielts/impromptu/history"
            className="inline-flex h-11 items-center gap-1.5 rounded-full px-3 text-sm font-medium hover:bg-muted"
          >
            <History className="size-4" aria-hidden />
            <span className="hidden sm:inline">{tr("writingSpeaking.history")}</span>
          </Link>
          {settingsSlot}
        </>
      ) : (
        <>
          <span className="hidden sm:block">
            <HeaderTabs
              label="Part"
              items={[1, 2, 3].map((p) => ({
                key: String(p),
                active: p === q.part,
                disabled: !parts.includes(p),
                label: (
                  <>
                    Part {p}
                    {parts.includes(p) && partDone(p) && <Check className="size-3.5" aria-hidden />}
                  </>
                ),
              }))}
            />
          </span>
          <Button
            size="form"
            className="h-11 rounded-full px-4 font-bold"
            disabled={finishing || recorder.recording}
            onClick={() => void finish()}
          >
            {tr("writingSpeaking.finish")}
          </Button>
        </>
      )}
    </WsHeader>
  );
}
