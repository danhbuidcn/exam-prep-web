import Link from "next/link";
import { Mic, NotebookPen } from "lucide-react";
import { ListFrame, type ListFilterDef } from "@/components/list/list-frame";
import { frameStateOf, listApiPath, type SearchParams } from "@/components/list/server";
import { callApi } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { band } from "./result-parts";
import type { FeedbackList, WsMistakes } from "./types";
import { card, chip, primaryBtn } from "./ws-header";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";

const STATUS_TONE: Record<string, string> = {
  graded: "border-success/40 text-success",
  grading: "border-primary/40 text-primary-text",
  quota: "border-warning/40 text-warning",
  waiting_whisper: "border-warning/40 text-warning",
  failed: "border-destructive/40 text-destructive",
  too_short: "text-muted-foreground",
  none: "text-muted-foreground",
};

const fmtDate = (iso: string, locale: Locale) =>
  new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: DEFAULT_TIMEZONE,
  });

const FEEDBACK_PAGE = 10;
const WS_MISTAKES_PAGE = 10;

export async function FeedbackListView({ locale, query }: { locale: Locale; query: SearchParams }) {
  const tr = (key: string) => t(locale, key);
  const data = await callApi<FeedbackList>("GET", listApiPath("/ielts/feedback", query, ["skill"]));
  const skill = data.filters.skill as "writing" | "speaking" | undefined;
  const empty = data.total === 0 && !data.q && !skill;
  const filters: ListFilterDef[] = [
    {
      key: "skill",
      label: tr("list.f.skill"),
      options: [
        { value: "writing", label: tr("s4.write") },
        { value: "speaking", label: tr("s4.speak") },
      ],
    },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr("s4.fbTitle")}</h1>
      {empty ? (
        <>
          <p className="text-muted-foreground">{tr("s4.fbEmptyHint")}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {(["writing", "speaking"] as const).map((s) => (
              <Link key={s} href={`/ielts/feedback/${s}/sample`} className={cn(card, "flex items-center gap-3 hover:border-primary/50")}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                  {s === "writing" ? <NotebookPen className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
                </span>
                <span className="min-w-0 flex-1">
                  <b className="block">{s === "writing" ? "Writing Task 2" : "Speaking · Part 1–3"}</b>
                  <span className="text-sm text-muted-foreground">{tr(s === "writing" ? "s4.write" : "s4.speak")}</span>
                </span>
                <span className={cn(chip, "border-warning/40 text-warning")}>{tr("s4.sample")}</span>
              </Link>
            ))}
          </div>
          <Link href="/ielts/mock-tests?skill=writing" className={primaryBtn}>
            {tr("s4.doATest")}
          </Link>
        </>
      ) : (
        <ListFrame
          locale={locale}
          placeholder={tr("list.search.feedback")}
          filters={filters}
          facets={data.facets}
          state={frameStateOf(data, FEEDBACK_PAGE)}
          total={data.total}
          defaultSize={FEEDBACK_PAGE}
        >
          <ul className="space-y-2" data-testid="list-rows">
            {data.items.map((x) => {
              const scope =
                x.scope === "full"
                  ? tr("s4.scope.full")
                  : x.scope === "impromptu"
                    ? tr("s4.scope.impromptu")
                    : x.scope === "task"
                      ? fill(tr("s4.scope.task"), { n: x.tasks.join(", ") })
                      : fill(tr("s4.scope.parts"), { n: x.tasks.join(", ") });
              return (
                <li key={`${x.skill}-${x.id}`} data-testid="list-row">
                  <Link
                    href={`/ielts/feedback/${x.skill}/${x.id}`}
                    className={cn(card, "flex flex-wrap items-center gap-3 py-3 hover:border-primary/50")}
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">
                      {x.skill === "writing" ? <NotebookPen className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate">{x.title}</b>
                      <span className="text-sm text-muted-foreground">
                        {tr(x.skill === "writing" ? "s4.write" : "s4.speak")} · {scope} · {fmtDate(x.createdAt, locale)}
                      </span>
                    </span>
                    {x.band !== null && x.status === "graded" ? (
                      <b className="text-xl tabular-nums">
                        {tr("s4.band")} {band(x.band)}
                      </b>
                    ) : (
                      <span className={cn(chip, STATUS_TONE[x.status])}>{tr(`s4.st.${x.status}`)}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </ListFrame>
      )}
    </div>
  );
}

export async function WsMistakesView({ locale, query }: { locale: Locale; query: SearchParams }) {
  const tr = (key: string) => t(locale, key);
  const data = await callApi<WsMistakes>("GET", listApiPath("/ielts/feedback/mistakes", query, ["skill"]));
  if (!data.types) return <p className="py-10 text-center text-muted-foreground">{tr("s4.wsEmpty")}</p>;
  const filters: ListFilterDef[] = [
    {
      key: "skill",
      label: tr("list.f.skill"),
      options: [
        { value: "writing", label: tr("s4.write") },
        { value: "speaking", label: tr("s4.speak") },
      ],
    },
  ];
  return (
    <div className="space-y-3">
      <p className="font-medium">{fill(tr("s4.wsSummary"), { n: data.types, m: data.fixes })}</p>
      <ListFrame
        locale={locale}
        placeholder={tr("list.search.wsMistakes")}
        filters={filters}
        facets={data.facets}
        state={frameStateOf(data, WS_MISTAKES_PAGE)}
        total={data.total}
        defaultSize={WS_MISTAKES_PAGE}
      >
        <div className="grid gap-3 md:grid-cols-2" data-testid="list-rows">
          {data.items.map((m) => (
            <article key={m.id} data-testid="list-row" className={cn(card, "space-y-2")}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn(chip, "text-muted-foreground")}>{tr(m.skill === "writing" ? "s4.write" : "s4.speak")}</span>
                <b>{m.type}</b>
                <span className="ml-auto text-sm font-semibold tabular-nums">{fill(tr("s4.times"), { n: m.count })}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {tr(`s4.crit.${m.criterion}`)} · {fill(tr("s4.lastSeen"), { d: fmtDate(m.last_seen_at, locale) })}
              </p>
              {m.last_quote && (
                <p className="text-sm">
                  <del className="text-destructive">{m.last_quote}</del> → <ins className="text-success no-underline">{m.last_fix}</ins>
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {m.grammarTopic && (
                  <Link
                    href={`/ielts/grammar/${m.grammarTopic}`}
                    className={cn(chip, "border-success/40 text-success hover:bg-success/10")}
                  >
                    {fill(tr("s4.grammarLesson"), { name: m.type })}
                  </Link>
                )}
                <Link
                  href={m.grammarTopic ? `/ielts/grammar/${m.grammarTopic}` : `/ielts/mock-tests?skill=${m.skill}`}
                  className="text-sm font-semibold text-primary-text hover:underline"
                >
                  {tr("s4.practiceNow")} →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </ListFrame>
    </div>
  );
}
