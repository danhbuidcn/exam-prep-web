import Link from "next/link";
import type { TestFacet } from "@exam-prep/core";
import { ViewTabs, type IeltsTab } from "@/components/ielts-tabs";
import { getIeltsFacets, getIeltsHistory, getIeltsTests, getProfile, type TestWithProgress } from "@/lib/api";
import { clock, fill } from "@/lib/format";
import { t, toLocale, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { SpeakingTab, WritingTab } from "@/components/ws/list-tabs";
import { TestCard } from "./test-card";

type Search = { tab?: string; skill?: string; module?: string; series?: string; by?: string; topic?: string; pick?: string; empty?: string };

const TOPICS = [
  "Xã hội & Văn hoá", "Kinh doanh & Công việc", "Giáo dục", "Nghệ thuật", "Khoa học & Công nghệ", "Môi trường", "Sức khoẻ",
  "Lịch sử", "Du lịch & Giao thông", "Động vật & Thiên nhiên", "Thành phố & Kiến trúc", "Tâm lý & Hành vi", "Đời sống hằng ngày",
];
const TYPE_LABEL: Record<string, string> = {
  note_completion: "Note/Form completion", sentence_completion: "Sentence completion", summary_completion: "Summary completion",
  multiple_choice: "Multiple choice", matching: "Matching features", matching_headings: "Matching headings",
  matching_information: "Matching information", true_false_not_given: "True/False/Not Given", yes_no_not_given: "Yes/No/Not Given",
  short_answer: "Short answer",
};

const pill = (active: boolean, disabled = false) =>
  cn("shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium", active ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground", !disabled && !active && "hover:text-foreground", disabled && "opacity-50");

export default async function MockTestsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const profile = await getProfile();
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const tab: IeltsTab = query.tab === "history" || query.tab === "topic" || query.tab === "type" ? query.tab : "tests";
  const skill = query.skill === "listening" || query.skill === "writing" || query.skill === "speaking" ? query.skill : "reading";
  const readingModule = query.module === "general" || query.module === "academic" ? query.module : profile.ielts_module === "general" ? "general" : "academic";
  const href = (over: Search) => {
    const merged: Record<string, string | undefined> = { skill, module: readingModule, series: query.series, ...(skill === "writing" ? { by: query.by, topic: query.topic } : {}), ...over };
    return `/ielts/mock-tests?${new URLSearchParams(Object.entries(merged).filter((e): e is [string, string] => Boolean(e[1])))}`;
  };
  const title = tab === "topic" ? tr("ieltsTopicTitle") : tab === "type" ? tr("ieltsTypeTitle") : tab === "history" ? tr("ieltsTabHistory") : tr("nav.mock-tests");

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{title}</h1>
        <Link href="/ielts/exam" className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground">{tr("ieltsTabExam")}</Link>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {tab === "tests" ? (
          <div className="flex max-w-full gap-1 overflow-x-auto rounded-full bg-muted p-1">
            {(["reading", "listening", "writing", "speaking"] as const).map((key) => (
              <Link key={key} href={href({ skill: key, series: undefined, by: undefined, topic: undefined, pick: undefined })} aria-current={skill === key ? "page" : undefined} className={pill(skill === key)}>
                {tr(`ielts${key.charAt(0).toUpperCase()}${key.slice(1)}`)}
              </Link>
            ))}
          </div>
        ) : (
          <span />
        )}
        {skill !== "writing" && skill !== "speaking" && <ViewTabs active={tab} locale={locale} />}
      </div>
      {tab === "history" && <History locale={locale} />}
      {tab === "topic" && <Browse by="topic" locale={locale} readingModule={readingModule} />}
      {tab === "type" && <Browse by="type" locale={locale} readingModule={readingModule} />}
      {tab === "tests" && skill === "writing" && <WritingTab locale={locale} module={readingModule} query={query} href={href} />}
      {tab === "tests" && skill === "speaking" && <SpeakingTab locale={locale} query={query} href={href} />}
      {tab === "tests" && (skill === "reading" || skill === "listening") && <Tests locale={locale} skill={skill} module={readingModule} series={query.series} href={href} />}
    </div>
  );
}

async function Tests({ locale, skill, module, series, href }: { locale: Locale; skill: string; module: string; series?: string; href: (o: Search) => string }) {
  const tr = (key: string) => t(locale, key);
  const { tests } = await getIeltsTests(skill, skill === "reading" ? module : undefined);
  const names = [...new Set(tests.map((x) => x.series).filter(Boolean))] as string[];
  const shown = tests.filter((x) => !series || x.series === series);
  const resumable = tests.filter((x) => x.progress.openAttempt);
  // Random: a test never submitted first; when all are done, the first one.
  const random: TestWithProgress | undefined = tests.find((x) => x.progress.submittedCount === 0 && !x.progress.openAttempt) ?? tests.find((x) => !x.progress.openAttempt);

  const other = module === "academic" ? "general" : "academic";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {skill === "reading" ? (
          <p className="text-sm text-muted-foreground">
            <span className="font-medium text-foreground">{tr(module === "academic" ? "ieltsAcademic" : "ieltsGeneral")}</span>
            {" · "}
            <Link href={href({ module: other, series: undefined })} className="text-primary-text underline-offset-2 hover:underline">{fill(tr("ieltsSwitchTo"), { name: tr(other === "academic" ? "ieltsAcademic" : "ieltsGeneral") })}</Link>
          </p>
        ) : (
          <span />
        )}
        {random && <Link href={`/ielts/${skill}/${random.id}`} className="inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium hover:bg-muted">{tr("ieltsRandom")}</Link>}
      </div>

      {resumable.length > 0 && (
        <section className="space-y-3 rounded-3xl border bg-card p-5">
          <h2 className="text-lg font-semibold">{tr("ieltsInProgress")}</h2>
          {resumable.map((test) => <TestCard key={test.id} test={test} locale={locale} bare />)}
        </section>
      )}

      {names.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <Link href={href({ series: undefined })} className={cn("rounded-full border px-4 py-1.5 text-sm", !series ? "border-primary bg-primary/10 text-primary-text" : "border-border")}>{fill(tr("ieltsAllSeries"), { n: tests.length })}</Link>
          {names.map((name) => (
            <Link key={name} href={href({ series: name })} className={cn("rounded-full border px-4 py-1.5 text-sm", series === name ? "border-primary bg-primary/10 text-primary-text" : "border-border")}>
              {name} ({tests.filter((x) => x.series === name).length})
            </Link>
          ))}
        </div>
      )}

      {shown.length === 0 && <p className="text-muted-foreground">{tr("ieltsEmptyTests")}</p>}
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {shown.map((test) => <TestCard key={test.id} test={test} locale={locale} />)}
      </div>
    </>
  );
}

type Target = { skill: string; testId: string; part: number };

/** First part that matches and was not practised yet; otherwise the first match. */
function pickPart(facets: TestFacet[], practiced: Map<string, number[]>, skill: string, match: (s: TestFacet["sections"][number]) => boolean, module: string): Target | null {
  const found: Target[] = [];
  for (const f of facets) {
    if (f.skill !== skill || (skill === "reading" && f.module !== module)) continue;
    for (const s of f.sections) if (match(s)) found.push({ skill, testId: f.id, part: s.partNumber });
  }
  return found.find((x) => !(practiced.get(x.testId) ?? []).includes(x.part)) ?? found[0] ?? null;
}

async function Browse({ by, locale, readingModule }: { by: "topic" | "type"; locale: Locale; readingModule: string }) {
  const tr = (key: string) => t(locale, key);
  const [{ facets }, { tests }] = await Promise.all([getIeltsFacets(), getIeltsTests()]);
  const practiced = new Map(tests.map((x) => [x.id, x.progress.practicedParts]));
  const link = (target: Target | null, label: string) =>
    target ? (
      <Link href={`/ielts/${target.skill}/${target.testId}?parts=${target.part}&feedback=end`} className="inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium hover:bg-muted">{label}</Link>
    ) : (
      <span aria-disabled className="inline-flex h-11 items-center rounded-full border px-4 text-sm opacity-40">{label}</span>
    );

  if (by === "topic") {
    const count = (skill: string, topic: string) => facets.filter((f) => f.skill === skill).reduce((n, f) => n + f.sections.filter((s) => s.topic === topic).length, 0);
    return (
      <>
        <p className="text-muted-foreground">{tr("ieltsTopicHint")}</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {TOPICS.map((topic) => (
            <div key={topic} className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4">
              <div className="min-w-0">
                <p className="font-semibold">{topic}</p>
                <p className="text-sm text-muted-foreground">{fill(tr("ieltsTopicCounts"), { l: count("listening", topic), r: count("reading", topic) })}</p>
              </div>
              <div className="flex gap-2">
                {link(pickPart(facets, practiced, "listening", (s) => s.topic === topic, readingModule), tr("ieltsListen"))}
                {link(pickPart(facets, practiced, "reading", (s) => s.topic === topic, readingModule), tr("ieltsRead"))}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  const shares = (skill: string) => {
    const parts = facets.filter((f) => f.skill === skill && (skill === "listening" || f.module === readingModule)).flatMap((f) => f.sections);
    const types = new Set(parts.flatMap((s) => Object.keys(s.types)));
    return [...types]
      .map((type) => ({ type, share: Math.round((parts.reduce((sum, s) => sum + (s.types[type] ?? 0) / s.questions, 0) / Math.max(1, parts.length)) * 100) }))
      .sort((a, b) => b.share - a.share);
  };
  return (
    <>
      <p className="text-muted-foreground">{tr("ieltsTypeHint")}</p>
      {(["listening", "reading"] as const).map((skill) => (
        <section key={skill} className="space-y-3">
          <h2 className="text-lg font-semibold">{tr(skill === "listening" ? "ieltsListening" : "ieltsReading")}</h2>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {shares(skill).map(({ type, share }) => (
              <div key={type} className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4">
                <div className="min-w-0">
                  <p className="font-semibold">{TYPE_LABEL[type] ?? type}</p>
                  <p className="text-sm text-muted-foreground">{fill(tr("ieltsShare"), { n: share })}</p>
                </div>
                {link(pickPart(facets, practiced, skill, (s) => (s.types[type] ?? 0) > 0, readingModule), tr("ieltsPractice"))}
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}

async function History({ locale }: { locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { history } = await getIeltsHistory();
  if (history.length === 0) return <p className="text-muted-foreground">{tr("ieltsHistoryEmpty")}</p>;
  return (
    <ul className="space-y-3">
      {history.map((item) => (
        <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-card p-4">
          <div className="min-w-0">
            <p className="truncate font-medium">{item.title ?? "—"}</p>
            <p className="text-sm text-muted-foreground">
              {new Date(item.submitted_at!).toLocaleDateString(locale)} · {tr(item.mode === "exam" ? "ieltsExamLabel" : item.parts.length ? "ieltsPracticeLabel" : "ieltsFullLabel")}
              {item.elapsed_seconds ? ` · ${clock(item.elapsed_seconds)}` : ""}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <p className="text-lg font-semibold tabular-nums">
              {item.band !== null ? `${tr("ieltsBand")} ${item.band.toFixed(1)}` : fill(tr("ieltsResultScore"), { a: item.raw_score ?? 0, b: item.max_score ?? 0 })}
            </p>
            <Link className="text-sm font-medium text-primary-text" href={`/ielts/${item.skill}/${item.test_ref}/result?attempt=${item.id}`}>
              {tr("ieltsView")} →
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}

