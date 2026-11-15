import Link from "next/link";
import { ERROR_REASONS, type ErrorReason } from "@exam-prep/shared";
import { getIeltsErrorLog, getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { WsMistakesView } from "@/components/ws/feedback-views";
import { ReasonPicker } from "./reason-picker";

type Search = { tab?: string; skill?: string; reason?: string; page?: string };
const PAGE_SIZE = 10;
const COLORS: Record<ErrorReason, string> = { time_out: "bg-destructive", unknown_word: "bg-warning", trap: "bg-sky-600", paraphrase: "bg-violet-600" };
const CHIP: Record<ErrorReason, string> = {
  time_out: "bg-destructive/10 text-destructive",
  unknown_word: "bg-warning/15 text-warning",
  trap: "bg-sky-600/10 text-sky-700 dark:text-sky-300",
  paraphrase: "bg-violet-600/10 text-violet-700 dark:text-violet-300",
};
const pill = (active: boolean) => cn("rounded-full px-4 py-2 text-sm font-medium", active ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground");

export default async function ErrorLogPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const [profile, { items }] = await Promise.all([getProfile(), getIeltsErrorLog()]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const tab = query.tab === "map" || query.tab === "ws" ? query.tab : "wrong";
  const skill = ["reading", "listening", "writing", "speaking"].includes(query.skill ?? "") ? query.skill! : "all";
  const reason = (ERROR_REASONS as readonly string[]).includes(query.reason ?? "") ? (query.reason as ErrorReason) : null;
  const href = (over: Search) => {
    const next = new URLSearchParams({ ...(tab !== "wrong" ? { tab } : {}), ...(skill !== "all" ? { skill } : {}), ...(reason ? { reason } : {}) });
    for (const [k, v] of Object.entries(over)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    return `/ielts/error-log${next.size ? `?${next}` : ""}`;
  };

  const inSkill = items.filter((i) => skill === "all" || i.skill === skill);
  const filtered = inSkill.filter((i) => !reason || i.reason === reason);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, Number(query.page) || 1), pages);
  const shown = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <h1 className="sr-only">{tr("errTitle")}</h1>
      <nav className="flex w-fit gap-1 rounded-full border bg-card p-1">
        <Link href={href({ tab: undefined, page: undefined })} className={pill(tab === "wrong")}>{tr("errTabWrong")}</Link>
        <Link href={href({ tab: "map", page: undefined })} className={pill(tab === "map")}>{tr("errTabMap")}</Link>
        <Link href={href({ tab: "ws", page: undefined })} className={pill(tab === "ws")}>{tr("errTabWs")}</Link>
      </nav>

      {tab === "ws" && <WsMistakesView locale={locale} />}

      {tab === "map" && <ParaphraseMap items={items} empty={tr("errMapEmpty")} />}

      {tab === "wrong" && items.length === 0 && (
        <div className="space-y-3 py-10 text-center">
          <p className="text-muted-foreground">{tr("errEmpty")}</p>
          <Link href="/ielts/mock-tests" className="inline-block rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">{tr("nav.mock-tests")}</Link>
        </div>
      )}

      {tab === "wrong" && items.length > 0 && (
        <>
          <section className="space-y-4 rounded-3xl border bg-card p-5">
            <h2 className="text-lg font-semibold">{tr("errLost")}</h2>
            {(["reading", "listening"] as const).map((s) => {
              const own = items.filter((i) => i.skill === s);
              if (!own.length) return null;
              const counts = ERROR_REASONS.map((r) => [r, own.filter((i) => i.reason === r).length] as const);
              const top = [...counts].sort((a, b) => b[1] - a[1])[0];
              return (
                <div key={s} className="space-y-1">
                  <p className="font-semibold text-primary-text">{tr(s === "reading" ? "ieltsReading" : "ieltsListening")}</p>
                  <div className="flex h-3 overflow-hidden rounded-full bg-muted" role="img" aria-label={counts.map(([r, n]) => `${tr(`errReason_${r}`)} ${n}`).join(", ")}>
                    {counts.filter(([, n]) => n > 0).map(([r, n]) => <span key={r} className={COLORS[r]} style={{ width: `${(n / own.length) * 100}%` }} />)}
                  </div>
                  <p className="text-sm text-muted-foreground">{fill(tr("errSummary"), { n: top[1], total: own.length, reason: tr(`errReason_${top[0]}`) })}</p>
                </div>
              );
            })}
            <ul className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              {ERROR_REASONS.map((r) => <li key={r} className="flex items-center gap-1"><span className={cn("size-2 rounded-full", COLORS[r])} />{tr(`errReason_${r}`)}</li>)}
            </ul>
          </section>

          <div className="space-y-3">
            <div className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1">
              {["all", "reading", "listening", "writing", "speaking"].map((s) => (
                <Link key={s} href={href({ skill: s === "all" ? undefined : s, page: undefined })} className={pill(skill === s)}>
                  {s === "all" ? tr("errAllSkills") : tr(`ielts${s[0].toUpperCase()}${s.slice(1)}`)}
                </Link>
              ))}
            </div>
            <div className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1">
              <Link href={href({ reason: undefined, page: undefined })} className={pill(!reason)}>{tr("errAllReasons")}</Link>
              {ERROR_REASONS.map((r) => <Link key={r} href={href({ reason: r, page: undefined })} className={cn(pill(reason === r), "whitespace-nowrap")}>{tr(`errReason_${r}`)}</Link>)}
            </div>
          </div>

          <ul className="space-y-3">
            {shown.map((item) => (
              <li key={`${item.attemptId}-${item.questionId}`} className="space-y-3 rounded-2xl border bg-card p-4">
                <p className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <span className="rounded-full bg-primary/10 px-2 py-0.5 font-medium text-primary-text">{tr(item.skill === "reading" ? "ieltsReading" : "ieltsListening")}</span>
                  {item.groupType.replace(/_/g, " ")} · {item.testTitle} · {new Date(item.submittedAt).toLocaleDateString(locale)}
                </p>
                <p><span className="font-semibold">{fill(tr("errQuestion"), { n: item.number })}.</span> {item.prompt}</p>
                <div className="grid gap-2 text-sm sm:grid-cols-2">
                  <p><span className="block text-xs text-muted-foreground">{tr("ieltsYourAnswer")}</span><span className="font-semibold text-destructive">{item.given || tr("ieltsBlank")}</span></p>
                  <p><span className="block text-xs text-muted-foreground">{tr("ieltsCorrectAnswer")}</span><span className="font-semibold text-success">{item.correct}</span></p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className={cn("rounded-full px-3 py-1 text-xs font-medium", CHIP[item.reason])}>
                    {tr(`errReason_${item.reason}`)}{item.auto ? ` · ${tr("errAuto")}` : ""}
                  </span>
                  <ReasonPicker attemptId={item.attemptId} questionId={item.questionId} current={item.reason} auto={item.auto} locale={locale} />
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
                  {item.explanation && (
                    <details>
                      <summary className="cursor-pointer text-primary-text">{tr("ieltsWhy")}</summary>
                      <p className="mt-2 text-muted-foreground">{item.explanation}</p>
                      {item.evidence && <p className="mt-2"><mark className="rounded bg-hl-green px-1 text-foreground">{item.evidence}</mark></p>}
                    </details>
                  )}
                  <Link className="text-primary-text" href={`/ielts/${item.skill}/${item.testId}/result?attempt=${item.attemptId}`}>{tr("errViewAttempt")}</Link>
                  <Link className="text-primary-text" href={`/ielts/${item.skill}/${item.testId}`}>{tr("errOpenTest")}</Link>
                </div>
              </li>
            ))}
          </ul>

          {pages > 1 && (
            <nav className="flex items-center justify-between text-sm">
              {page > 1 ? <Link className="rounded-full border px-4 py-2" href={href({ page: String(page - 1) })}>{tr("errPrev")}</Link> : <span />}
              <span className="text-muted-foreground tabular-nums">{fill(tr("errPage"), { p: page, pages, n: filtered.length })}</span>
              {page < pages ? <Link className="rounded-full border px-4 py-2" href={href({ page: String(page + 1) })}>{tr("errNext")}</Link> : <span />}
            </nav>
          )}
        </>
      )}
    </div>
  );
}

function ParaphraseMap({ items, empty }: { items: { pairs: { question: string; passage: string }[] }[]; empty: string }) {
  const seen = new Set<string>();
  const pairs = items.flatMap((i) => i.pairs).filter((p) => {
    const key = `${p.question}|${p.passage}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  if (!pairs.length) return <p className="text-muted-foreground">{empty}</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {pairs.map((p) => (
        <li key={`${p.question}|${p.passage}`} className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4">
          <span className="font-medium">{p.question}</span>
          <span aria-hidden className="text-muted-foreground">↔</span>
          <span className="font-medium text-primary-text">{p.passage}</span>
        </li>
      ))}
    </ul>
  );
}
