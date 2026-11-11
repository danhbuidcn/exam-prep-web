import { notFound } from "next/navigation";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { DictationRunner, type DictationLesson } from "@/components/dictation/runner";

/** F7 full-screen lesson. `?mode=full|blanks`. Resumes the open run of that mode; a new run starts on the first check. */
export default async function DictationPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ mode?: string }> }) {
  const { id } = await params;
  const mode = (await searchParams).mode === "blanks" ? "blanks" : "full";
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [lesson, profile] = await Promise.all([
    callApi<DictationLesson>("GET", `/ielts/dictation/${id}?mode=${mode}`).catch((e: unknown) => {
      if (e instanceof Error && / 404$/.test(e.message)) return null;
      throw e;
    }),
    getProfile(),
  ]);
  if (!lesson) notFound();
  return <DictationRunner key={`${id}:${mode}`} lesson={lesson} attempt={lesson.attempt} mode={mode} locale={toLocale(profile.locale)} />;
}
