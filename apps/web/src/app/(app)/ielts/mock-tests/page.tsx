import Link from "next/link";
import { getIeltsHistory, getIeltsTests, getProfile } from "@/lib/api";
import { clock, fill } from "@/lib/format";
import { t, toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { TestCard } from "./test-card";

type Search = { tab?: string; skill?: string; module?: string };

const pill = (active: boolean) =>
  cn("rounded-full px-4 py-2 text-sm font-medium", active ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground");

export default async function MockTestsPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const profile = await getProfile();
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const tab = query.tab === "history" ? "history" : "tests";
  const skill = query.skill === "listening" ? "listening" : "reading";
  const readingModule = query.module === "general" || query.module === "academic" ? query.module : profile.ielts_module === "general" ? "general" : "academic";
  const href = (over: Search) => `/ielts/mock-tests?${new URLSearchParams({ tab, skill, module: readingModule, ...over } as Record<string, string>)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{tr("nav.mock-tests")}</h1>
        <nav className="flex gap-1 rounded-full border bg-card p-1" aria-label={tr("nav.mock-tests")}>
          <Link href={href({ tab: "tests" })} className={pill(tab === "tests")}>{tr("ieltsTabTests")}</Link>
          <Link href={href({ tab: "history" })} className={pill(tab === "history")}>{tr("ieltsTabHistory")}</Link>
        </nav>
      </div>
      {tab === "history" ? <History locale={locale} /> : <Tests locale={locale} skill={skill} module={readingModule} href={href} />}
    </div>
  );
}

async function Tests({ locale, skill, module, href }: { locale: "vi" | "en"; skill: string; module: string; href: (o: Search) => string }) {
  const tr = (key: string) => t(locale, key);
  const { tests } = await getIeltsTests(skill, skill === "reading" ? module : undefined);
  const resumable = tests.filter((x) => x.progress.openAttempt);
  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex gap-1 rounded-full bg-muted p-1">
          <Link href={href({ skill: "reading" })} className={pill(skill === "reading")}>{tr("ieltsReading")}</Link>
          <Link href={href({ skill: "listening" })} className={pill(skill === "listening")}>{tr("ieltsListening")}</Link>
        </div>
        {skill === "reading" && (
          <div className="flex gap-1 rounded-full bg-muted p-1">
            <Link href={href({ module: "academic" })} className={pill(module === "academic")}>{tr("ieltsAcademic")}</Link>
            <Link href={href({ module: "general" })} className={pill(module === "general")}>{tr("ieltsGeneral")}</Link>
          </div>
        )}
      </div>

      {resumable.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">{tr("ieltsInProgress")}</h2>
          {resumable.map((test) => (
            <TestCard key={test.id} test={test} locale={locale} highlight />
          ))}
        </section>
      )}

      <section className="space-y-3">
        {tests.length === 0 && <p className="text-muted-foreground">{tr("ieltsEmptyTests")}</p>}
        {tests.filter((x) => !x.progress.openAttempt).map((test) => (
          <TestCard key={test.id} test={test} locale={locale} />
        ))}
      </section>
    </>
  );
}

async function History({ locale }: { locale: "vi" | "en" }) {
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
              {new Date(item.submitted_at!).toLocaleDateString(locale)} · {tr(item.parts.length ? "ieltsPracticeLabel" : "ieltsFullLabel")}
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
