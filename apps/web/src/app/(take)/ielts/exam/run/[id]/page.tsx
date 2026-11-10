import { notFound, redirect } from "next/navigation";
import { getExamState, getIeltsAttemptTest, getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale } from "@/lib/i18n";
import { Taker } from "../../../[skill]/[id]/taker";
import { startSectionAction } from "./actions";

const MINUTES = { listening: 32, reading: 60 } as const;

export default async function ExamRunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [state, profile] = await Promise.all([getExamState(id).catch(() => null), getProfile()]);
  if (!state) notFound();
  if (state.finished) redirect(`/ielts/exam/run/${id}/review`);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const skillName = (s: string) => tr(s === "listening" ? "ieltsListening" : "ieltsReading");

  if (state.openChild) {
    const test = await getIeltsAttemptTest(state.openChild.id);
    return <Taker attempt={state.openChild} test={test} locale={locale} exam={{ parentId: id, number: state.sectionNumber, count: state.sectionCount }} />;
  }

  // Between parts: the clock of the next part only starts when the learner says so.
  const previous = state.children.filter((c) => c.status === "submitted").at(-1)?.skill ?? "listening";
  const next = state.section;
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="rounded-full bg-exam px-3 py-1 text-xs font-bold tracking-wide text-exam-foreground">{tr("examBadge")}</p>
      <h1 className="text-2xl font-semibold">{fill(tr("examWaitDone"), { done: skillName(previous), next: skillName(next), m: MINUTES[next as keyof typeof MINUTES] })}</h1>
      <form action={startSectionAction.bind(null, id)} className="w-full">
        <button type="submit" className="h-12 w-full rounded-2xl bg-primary px-6 font-semibold text-primary-foreground">{fill(tr("examStartNext"), { next: skillName(next) })}</button>
      </form>
    </main>
  );
}
