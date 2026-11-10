import { notFound } from "next/navigation";
import { getIeltsAttemptTest, getProfile, startIeltsAttempt } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { Taker } from "./taker";

type Search = { parts?: string; feedback?: string };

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
  const attempt = await startIeltsAttempt({
    testId: id,
    mode: parts.length ? "drill" : "practice",
    parts,
    feedback: query.feedback === "instant" ? "instant" : "end",
  });
  const [test, profile] = await Promise.all([getIeltsAttemptTest(attempt.id), getProfile()]);
  if (test.skill !== skill) notFound();
  return <Taker attempt={attempt} test={test} locale={toLocale(profile.locale)} />;
}
