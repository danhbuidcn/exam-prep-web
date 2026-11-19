import { notFound } from "next/navigation";
import { getProfile, startIeltsAttempt } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { roadNodeOf } from "@/components/road/road-node";
import { CachedTaker } from "./cached-taker";

type Search = { parts?: string; feedback?: string; from?: string; node?: string };

export default async function TakeTestPage({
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
  const parts = (query.parts ?? "").split(",").map(Number).filter((n) => Number.isInteger(n) && n >= 1 && n <= 4);

  // Starting is the same call as resuming: the API returns the unfinished attempt if there is one.
  // The test body is not fetched here: the browser keeps it (see CachedTaker), so only the attempt is on the critical path.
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
