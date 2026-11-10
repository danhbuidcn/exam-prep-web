import Link from "next/link";
import { getExamSeries, getOpenExam, getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale } from "@/lib/i18n";
import { IeltsTabs } from "@/components/ielts-tabs";
import { ExamSelect } from "./exam-select";

export default async function ExamPage() {
  const profile = await getProfile();
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const ieltsModule = profile.ielts_module === "general" ? "general" : "academic";
  const [{ series }, { open }] = await Promise.all([getExamSeries(ieltsModule), getOpenExam()]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">{tr("examTitle")}</h1>
        <IeltsTabs active="exam" locale={locale} />
      </div>
      {open && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary bg-card p-4">
          <div>
            <p className="font-semibold">{tr("examResume")}</p>
            <p className="text-sm text-muted-foreground">{tr("comboLR")} · {fill(tr("examPhase"), { k: open.sectionNumber, n: open.sectionCount })}</p>
          </div>
          <Link href={`/ielts/exam/run/${open.id}`} className="inline-flex h-11 items-center rounded-full bg-primary px-5 font-semibold text-primary-foreground">{tr("ieltsResume")}</Link>
        </div>
      )}
      <ExamSelect series={series} module={ieltsModule} locale={locale} />
      <p className="text-sm text-muted-foreground">{tr("examNote")}</p>
    </div>
  );
}
