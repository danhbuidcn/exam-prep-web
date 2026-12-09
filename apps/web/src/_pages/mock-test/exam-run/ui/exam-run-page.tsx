import { notFound, redirect } from "next/navigation";
import { getExamState, getProfile } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale } from "@exam-prep/i18n";
import { CachedTaker } from "@/features/test-taker";
import { startSectionAction } from "../api/exam-run-actions";

const MINUTES = { listening: 32, reading: 60 } as const;

export async function ExamRunPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [state, profile] = await Promise.all([getExamState(id).catch(() => null), getProfile()]);
  if (!state) notFound();
  if (state.finished) redirect(`/ielts/exam/run/${id}/review`);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const skillName = (s: string) => tr(s === "listening" ? "ieltsListening" : "ieltsReading");

  if (state.openChild) {
    return (
      <CachedTaker
        key={state.openChild.id}
        attempt={state.openChild}
        locale={locale}
        exam={{ parentId: id, number: state.sectionNumber, count: state.sectionCount }}
      />
    );
  }

  const previous = state.children.filter((c) => c.status === "submitted").at(-1)?.skill ?? "listening";
  const next = state.section;
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center gap-6 px-6 text-center">
      <p className="rounded-full bg-exam px-3 py-1 text-xs font-bold tracking-wide text-exam-foreground">{tr("examBadge")}</p>
      <h1 className="text-2xl font-semibold">
        {fill(tr("examWaitDone"), { done: skillName(previous), next: skillName(next), m: MINUTES[next as keyof typeof MINUTES] })}
      </h1>
      <form action={startSectionAction.bind(null, id)} className="w-full">
        <button type="submit" className="h-12 w-full rounded-2xl bg-primary px-6 font-semibold text-primary-foreground">
          {fill(tr("examStartNext"), { next: skillName(next) })}
        </button>
      </form>
    </main>
  );
}
