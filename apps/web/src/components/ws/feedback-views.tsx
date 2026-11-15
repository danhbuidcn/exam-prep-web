import Link from "next/link";
import { Mic, NotebookPen } from "lucide-react";
import { callApi } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { band } from "./result-parts";
import type { FeedbackList, WsMistakes } from "./types";
import { card, chip, primaryBtn } from "./ws-header";

const STATUS_TONE: Record<string, string> = {
  graded: "border-success/40 text-success",
  grading: "border-primary/40 text-primary-text",
  quota: "border-warning/40 text-warning",
  waiting_whisper: "border-warning/40 text-warning",
  failed: "border-destructive/40 text-destructive",
  too_short: "text-muted-foreground",
  none: "text-muted-foreground",
};

const fmtDate = (iso: string, locale: Locale) => new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { day: "2-digit", month: "2-digit", year: "numeric" });

/** F8 list: newest first, 20 per page, filter All / Writing / Speaking; samples when nothing is graded yet. */
export async function FeedbackListView({ locale, skill, page }: { locale: Locale; skill?: "writing" | "speaking"; page: number }) {
  const tr = (key: string) => t(locale, key);
  const data = await callApi<FeedbackList>("GET", `/ielts/feedback?${new URLSearchParams({ ...(skill ? { skill } : {}), offset: String((page - 1) * 20) })}`);
  const filterHref = (s?: string) => `/ielts/feedback${s ? `?skill=${s}` : ""}`;
  const pill = (on: boolean) => cn("rounded-full px-4 py-2 text-sm font-medium", on ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground");
  const empty = data.items.length === 0 && page === 1;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr("s4.fbTitle")}</h1>
      <nav aria-label={tr("s4.fbTitle")} className="flex w-fit gap-1 rounded-full bg-muted p-1">
        <Link href={filterHref()} aria-current={!skill ? "page" : undefined} className={pill(!skill)}>{tr("s4.fbAll")}</Link>
        <Link href={filterHref("writing")} aria-current={skill === "writing" ? "page" : undefined} className={pill(skill === "writing")}>{tr("s4.write")}</Link>
        <Link href={filterHref("speaking")} aria-current={skill === "speaking" ? "page" : undefined} className={pill(skill === "speaking")}>{tr("s4.speak")}</Link>
      </nav>
      {empty ? (
        <>
          <p className="text-muted-foreground">{tr("s4.fbEmptyHint")}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {(["writing", "speaking"] as const).filter((s) => !skill || s === skill).map((s) => (
              <Link key={s} href={`/ielts/feedback/${s}/sample`} className={cn(card, "flex items-center gap-3 hover:border-primary/50")}>
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">{s === "writing" ? <NotebookPen className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}</span>
                <span className="min-w-0 flex-1">
                  <b className="block">{s === "writing" ? "Writing Task 2" : "Speaking · Part 1–3"}</b>
                  <span className="text-sm text-muted-foreground">{tr(s === "writing" ? "s4.write" : "s4.speak")}</span>
                </span>
                <span className={cn(chip, "border-warning/40 text-warning")}>{tr("s4.sample")}</span>
              </Link>
            ))}
          </div>
          <Link href="/ielts/mock-tests?skill=writing" className={primaryBtn}>{tr("s4.doATest")}</Link>
        </>
      ) : (
        <>
          <ul className="space-y-2">
            {data.items.map((x) => {
              const scope =
                x.scope === "full" ? tr("s4.scope.full")
                : x.scope === "impromptu" ? tr("s4.scope.impromptu")
                : x.scope === "task" ? fill(tr("s4.scope.task"), { n: x.tasks.join(", ") })
                : fill(tr("s4.scope.parts"), { n: x.tasks.join(", ") });
              return (
                <li key={`${x.skill}-${x.id}`}>
                  <Link href={`/ielts/feedback/${x.skill}/${x.id}`} className={cn(card, "flex flex-wrap items-center gap-3 py-3 hover:border-primary/50")}>
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted">{x.skill === "writing" ? <NotebookPen className="size-5" aria-hidden /> : <Mic className="size-5" aria-hidden />}</span>
                    <span className="min-w-0 flex-1">
                      <b className="block truncate">{x.title}</b>
                      <span className="text-sm text-muted-foreground">{tr(x.skill === "writing" ? "s4.write" : "s4.speak")} · {scope} · {fmtDate(x.createdAt, locale)}</span>
                    </span>
                    {x.band !== null && x.status === "graded" ? (
                      <b className="text-xl tabular-nums">{tr("s4.band")} {band(x.band)}</b>
                    ) : (
                      <span className={cn(chip, STATUS_TONE[x.status])}>{tr(`s4.st.${x.status}`)}</span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          {data.more && (
            <Link href={`/ielts/feedback?${new URLSearchParams({ ...(skill ? { skill } : {}), page: String(page + 1) })}`} className="block h-11 rounded-xl border text-center text-sm leading-[44px] font-medium hover:bg-muted">{tr("s4.more")}</Link>
          )}
        </>
      )}
    </div>
  );
}

/** Error log tab "Viết & Nói": repeated mistake types, most frequent first. */
export async function WsMistakesView({ locale }: { locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const data = await callApi<WsMistakes>("GET", "/ielts/feedback/mistakes");
  if (!data.items.length) return <p className="py-10 text-center text-muted-foreground">{tr("s4.wsEmpty")}</p>;
  return (
    <div className="space-y-3">
      <p className="font-medium">{fill(tr("s4.wsSummary"), { n: data.types, m: data.total })}</p>
      <div className="grid gap-3 md:grid-cols-2">
        {data.items.map((m) => (
          <article key={m.id} className={cn(card, "space-y-2")}>
            <div className="flex flex-wrap items-center gap-2">
              <span className={cn(chip, "text-muted-foreground")}>{tr(m.skill === "writing" ? "s4.write" : "s4.speak")}</span>
              <b>{m.type}</b>
              <span className="ml-auto text-sm font-semibold tabular-nums">{fill(tr("s4.times"), { n: m.count })}</span>
            </div>
            <p className="text-xs text-muted-foreground">{tr(`s4.crit.${m.criterion}`)} · {fill(tr("s4.lastSeen"), { d: fmtDate(m.last_seen_at, locale) })}</p>
            {m.last_quote && (
              <p className="text-sm"><del className="text-destructive">{m.last_quote}</del> → <ins className="text-success no-underline">{m.last_fix}</ins></p>
            )}
            <div className="flex flex-wrap gap-2">
              {m.grammarTopic && <Link href={`/ielts/grammar/${m.grammarTopic}`} className={cn(chip, "border-success/40 text-success hover:bg-success/10")}>{fill(tr("s4.grammarLesson"), { name: m.type })}</Link>}
              <Link href={m.grammarTopic ? `/ielts/grammar/${m.grammarTopic}` : `/ielts/mock-tests?skill=${m.skill}`} className="text-sm font-semibold text-primary-text hover:underline">{tr("s4.practiceNow")} →</Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
