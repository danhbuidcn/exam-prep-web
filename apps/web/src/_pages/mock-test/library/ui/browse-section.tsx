import Link from "next/link";
import type { TestFacet } from "@exam-prep/core";
import { getIeltsFacets, getIeltsTests } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { TOPIC_KEYS, TYPE_LABEL } from "./library-shared";

type Target = { skill: string; testId: string; part: number };

function pickPart(
  facets: TestFacet[],
  practiced: Map<string, number[]>,
  skill: string,
  match: (s: TestFacet["sections"][number]) => boolean,
  module: string,
): Target | null {
  const found: Target[] = [];
  for (const f of facets) {
    if (f.skill !== skill || (skill === "reading" && f.module !== module)) continue;
    for (const s of f.sections) if (match(s)) found.push({ skill, testId: f.id, part: s.partNumber });
  }
  return found.find((x) => !(practiced.get(x.testId) ?? []).includes(x.part)) ?? found[0] ?? null;
}

export async function Browse({ by, locale, readingModule }: { by: "topic" | "type"; locale: Locale; readingModule: string }) {
  const tr = (key: string) => t(locale, key);
  const [{ facets }, { tests }] = await Promise.all([getIeltsFacets(), getIeltsTests()]);
  const practiced = new Map(tests.map((x) => [x.id, x.progress.practicedParts]));
  const link = (target: Target | null, label: string) =>
    target ? (
      <Link
        href={`/ielts/${target.skill}/${target.testId}?parts=${target.part}&feedback=end`}
        className="inline-flex h-11 items-center rounded-full border px-4 text-sm font-medium hover:bg-muted"
      >
        {label}
      </Link>
    ) : (
      <span aria-disabled className="inline-flex h-11 items-center rounded-full border px-4 text-sm opacity-40">
        {label}
      </span>
    );

  if (by === "topic") {
    const topics = TOPIC_KEYS.map((key) => ({ value: t("vi", `ieltsTopicNames.${key}`), label: tr(`ieltsTopicNames.${key}`) }));
    const count = (skill: string, topic: string) =>
      facets.filter((f) => f.skill === skill).reduce((n, f) => n + f.sections.filter((s) => s.topic === topic).length, 0);
    return (
      <>
        <p className="text-muted-foreground">{tr("ieltsTopicHint")}</p>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {topics.map(({ value: topic, label }) => (
            <div key={topic} className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4">
              <div className="min-w-0">
                <p className="font-semibold">{label}</p>
                <p className="text-sm text-muted-foreground">
                  {fill(tr("ieltsTopicCounts"), { l: count("listening", topic), r: count("reading", topic) })}
                </p>
              </div>
              <div className="flex gap-2">
                {link(
                  pickPart(facets, practiced, "listening", (s) => s.topic === topic, readingModule),
                  tr("ieltsListen"),
                )}
                {link(
                  pickPart(facets, practiced, "reading", (s) => s.topic === topic, readingModule),
                  tr("ieltsRead"),
                )}
              </div>
            </div>
          ))}
        </div>
      </>
    );
  }

  const shares = (skill: string) => {
    const parts = facets
      .filter((f) => f.skill === skill && (skill === "listening" || f.module === readingModule))
      .flatMap((f) => f.sections);
    const types = new Set(parts.flatMap((s) => Object.keys(s.types)));
    return [...types]
      .map((type) => ({
        type,
        share: Math.round((parts.reduce((sum, s) => sum + (s.types[type] ?? 0) / s.questions, 0) / Math.max(1, parts.length)) * 100),
      }))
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
                {link(
                  pickPart(facets, practiced, skill, (s) => (s.types[type] ?? 0) > 0, readingModule),
                  tr("ieltsPractice"),
                )}
              </div>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
