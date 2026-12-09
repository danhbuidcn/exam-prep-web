import { notFound } from "next/navigation";
import { getProfile, startIeltsAttempt } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { roadNodeOf } from "@/entities/learning-road";
import { CachedTaker } from "@/features/test-taker";

type Search = { parts?: string; feedback?: string; from?: string; node?: string };

export async function SkillTestPage({
  params,
  searchParams,
}: {
  params: Promise<{ skill: string; id: string }>;
  searchParams: Promise<Search>;
}) {
  const { skill, id } = await params;
  const query = await searchParams;
  if (skill !== "listening" && skill !== "reading") notFound();
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const parts = (query.parts ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n >= 1 && n <= 4);

  const [attempt, profile] = await Promise.all([
    startIeltsAttempt({
      testId: id,
      mode: parts.length ? "drill" : "practice",
      parts,
      feedback: query.feedback === "instant" ? "instant" : "end",
    }),
    getProfile(),
  ]);
  if (attempt.skill && attempt.skill !== skill) notFound();
  return <CachedTaker key={attempt.id} attempt={attempt} locale={toLocale(profile.locale)} skill={skill} roadNode={roadNodeOf(query)} />;
}
