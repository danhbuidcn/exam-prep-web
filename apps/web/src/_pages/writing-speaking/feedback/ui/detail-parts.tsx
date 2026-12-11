"use client";

import Link from "next/link";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

export const tabCls = (on: boolean) =>
  cn(
    "min-h-10 rounded-full border px-4 text-sm font-medium",
    on ? "border-primary bg-primary/10 text-primary-text" : "border-transparent text-muted-foreground hover:text-foreground",
  );

export const segCls = (on: boolean) =>
  cn(
    "min-h-9 whitespace-nowrap rounded-md px-3 text-sm",
    on ? "bg-card font-medium text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground hover:text-foreground",
  );

export function IssueRow({
  issue,
  n,
  locale,
  showGrammar,
  extra,
}: {
  issue: { quote: string; fix: string; type: string; why: string; grammarTopic?: string | null };
  n: number;
  locale: Locale;
  showGrammar: boolean;
  extra?: React.ReactNode;
}) {
  return (
    <div className="flex gap-3 py-2">
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-destructive text-xs font-bold text-white">{n}</span>
      <div className="min-w-0 space-y-1 text-sm">
        <p>
          <del className="text-destructive decoration-2">{issue.quote}</del> →{" "}
          <ins className="font-medium text-success no-underline">{issue.fix}</ins>
        </p>
        <p className="text-xs text-muted-foreground">
          {issue.type} · {issue.why}
        </p>
        {extra}
        {showGrammar && issue.grammarTopic && (
          <Link
            href={`/ielts/grammar/${issue.grammarTopic}`}
            className="inline-flex rounded-full border border-success/40 px-2.5 py-0.5 text-xs text-success hover:bg-success/10"
          >
            {fill(t(locale, "writingSpeaking.grammarLesson"), { name: issue.type })}
          </Link>
        )}
      </div>
    </div>
  );
}

export function marked(sentence: string, issues: { quote: string }[], numberOf: (i: { quote: string }) => number) {
  const parts: React.ReactNode[] = [];
  let rest = sentence;
  const lower = () => rest.toLowerCase();
  const sorted = issues
    .map((i) => ({ i, at: sentence.toLowerCase().indexOf(i.quote.toLowerCase()) }))
    .filter((x) => x.at >= 0)
    .sort((a, b) => a.at - b.at);
  let offset = 0;
  for (const { i } of sorted) {
    const at = lower().indexOf(i.quote.toLowerCase());
    if (at < 0) continue;
    parts.push(rest.slice(0, at));
    parts.push(
      <mark
        key={`${offset}-${at}`}
        className="rounded bg-destructive/12 px-0.5 text-inherit underline decoration-destructive decoration-2 underline-offset-4"
      >
        {rest.slice(at, at + i.quote.length)}
        <sup className="ml-0.5 font-bold text-destructive">{numberOf(i)}</sup>
      </mark>,
    );
    offset += at + i.quote.length;
    rest = rest.slice(at + i.quote.length);
  }
  parts.push(rest);
  return parts;
}
