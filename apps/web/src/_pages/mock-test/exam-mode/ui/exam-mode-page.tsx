import Link from "next/link";
import { getExamSeries, getOpenExam, getProfile } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale } from "@exam-prep/i18n";
import { ExamSelect } from "./exam-select";

export async function ExamModePage() {
  const profile = await getProfile();
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const ieltsModule = profile.ielts_module === "general" ? "general" : "academic";
  const [{ series }, { open }] = await Promise.all([getExamSeries(ieltsModule), getOpenExam()]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{tr("examTitle")}</h1>
        <Link
          href="/ielts/mock-tests"
          className="inline-flex h-11 items-center rounded-full border px-5 text-sm font-medium hover:bg-muted"
        >
          ← {tr("ieltsTabTests")}
        </Link>
      </div>
      {open && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-hero)] border border-primary bg-gradient-to-br from-primary/20 to-card p-5 shadow-card">
          <div>
            <p className="font-semibold">{tr("examResume")}</p>
            <p className="text-sm text-muted-foreground">
              {tr("comboLR")} · {fill(tr("examPhase"), { k: open.sectionNumber, n: open.sectionCount })}
            </p>
          </div>
          <Link
            href={`/ielts/exam/run/${open.id}`}
            className="inline-flex h-[52px] items-center rounded-2xl bg-primary px-6 font-bold text-primary-foreground max-sm:w-full max-sm:justify-center"
          >
            {tr("ieltsResume")}
          </Link>
        </div>
      )}
      <ExamSelect series={series} module={ieltsModule} locale={locale} />
      <p className="text-sm text-muted-foreground">{tr("examNote")}</p>
    </div>
  );
}
