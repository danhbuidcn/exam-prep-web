"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronUp, Lock, Play, Target } from "lucide-react";
import { Segmented } from "@/components/ui/segmented";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { card, chip, chipTone, type Overview, type OverviewTier } from "./shared";

type Skill = "all" | "w1" | "w2" | "speaking";

/** Grammar home below the title: the "Next" card, links, skill filter, 4 tiers (only the current one open). */
export function OverviewBody({ data, locale }: { data: Overview; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [filterOpen, setFilterOpen] = useState(false);
  const [skill, setSkill] = useState<Skill>("all");
  const [open, setOpen] = useState<string | null>(data.tiers.find((x) => x.current)?.id ?? data.tiers[0]?.id ?? null);
  const name = (x: { name_en: string; name_vi: string }) => (locale === "vi" ? x.name_vi : x.name_en);
  const next = data.next;

  return (
    <>
      {next.kind === "lesson" && "topicSlug" in next ? (
        <Link href={`/ielts/grammar/${next.topicSlug}/${next.lessonSlug}`} className={cn(card, "flex flex-col gap-1 p-4 hover:border-primary sm:px-5")}>
          <b className="flex items-center gap-2 text-base"><Play className="size-[18px] shrink-0 text-primary-text" aria-hidden />{fill(tr("grammar.next.lesson"), { topic: next.topicEn, lesson: next.lessonEn })}</b>
          <span className="text-sm text-muted-foreground">
            {next.topicVi} · {next.lessonVi}
            {next.at > 0 && ` · ${fill(tr("grammar.state.doing"), { n: Math.min(next.at + 1, next.questions), total: next.questions })}`}
          </span>
        </Link>
      ) : next.kind === "check" ? (
        <Link href="/ielts/grammar/check" className={cn(card, "flex flex-col gap-1 p-4 hover:border-primary sm:px-5")}>
          <b className="flex items-center gap-2 text-base"><Target className="size-[18px] shrink-0 text-primary-text" aria-hidden />{tr("grammar.next.check")}</b>
          <span className="text-sm text-muted-foreground">{tr("grammar.next.checkHint")}</span>
        </Link>
      ) : (
        <div className={cn(card, "flex flex-col gap-1 p-4 sm:px-5")}>
          <b className="text-base">{tr("grammar.next.allDone")}</b>
          <span className="text-sm text-muted-foreground">{tr("grammar.next.allDoneHint")}</span>
        </div>
      )}

      <p className="flex flex-wrap items-center gap-x-1 text-sm text-muted-foreground">
        <Link href="/ielts/grammar/mistakes" className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">{fill(tr("grammar.myMistakes"), { n: data.mistakes })}</Link>
        {next.kind !== "check" && (
          <>
            <span aria-hidden>·</span>
            <Link href="/ielts/grammar/check" className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">{tr("grammar.findGaps")}</Link>
          </>
        )}
        <span aria-hidden>·</span>
        <button type="button" aria-expanded={filterOpen} onClick={() => setFilterOpen(!filterOpen)} className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
          {tr(skill === "all" ? "grammar.filter" : "grammar.filterOn")}
        </button>
      </p>
      {(filterOpen || skill !== "all") && (
        <div className="max-w-full overflow-x-auto">
          <Segmented<Skill>
            value={skill}
            onChange={setSkill}
            label={tr("grammar.filter")}
            options={(["all", "w1", "w2", "speaking"] as Skill[]).map((s) => [s, tr(`grammar.skill.${s}`)])}
          />
        </div>
      )}

      <div className="space-y-3">
        {data.tiers.map((tier) => (
          <TierSection key={tier.id} tier={tier} locale={locale} skill={skill} open={open === tier.id} onToggle={() => setOpen(open === tier.id ? null : tier.id)} name={name(tier)} />
        ))}
      </div>
    </>
  );
}

function TierSection({ tier, locale, skill, open, onToggle, name }: { tier: OverviewTier; locale: Locale; skill: Skill; open: boolean; onToggle: () => void; name: string }) {
  const tr = (key: string) => t(locale, key);
  const topics = tier.topics.filter((x) => skill === "all" || x.skills.includes(skill));
  const mastered = tier.topics.filter((x) => x.mastered).length;
  const Chevron = open ? ChevronUp : ChevronDown;
  return (
    <section className={cn(!open && cn(card, "px-4"))}>
      <button type="button" aria-expanded={open} onClick={onToggle} className="flex min-h-12 w-full items-center gap-3 py-1 text-left">
        <span className="flex min-w-0 flex-1 flex-wrap items-baseline gap-x-3 gap-y-0.5">
        <h2 className="text-lg font-semibold">
          {name}
          {tier.band_label && <span className="ml-2 text-sm font-normal text-muted-foreground">{fill(tr("grammar.band"), { b: tier.band_label })}</span>}
        </h2>
        <span className="text-sm text-muted-foreground">{fill(tr("grammar.tierRow"), { n: tier.topics.length, m: mastered })}</span>
        </span>
        <Chevron className="size-[18px] shrink-0 text-muted-foreground" aria-hidden />
      </button>
      {open && (
        <div className="mt-2 space-y-3">
          {topics.length === 0 ? (
            <p className="text-sm text-muted-foreground">{tr("grammar.noTopics")}</p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
              {topics.map((x) => {
                const sub = locale === "vi" ? x.name_vi : null;
                if (x.lessons === 0)
                  return (
                    <div key={x.id} aria-disabled className={cn(card, "flex min-w-0 flex-col gap-1.5 break-words p-3 opacity-55 sm:p-4")}>
                      <b>{x.name_en}</b>
                      {sub && <span className="text-sm text-muted-foreground">{sub}</span>}
                      <span className={cn(chip, chipTone.muted)}>{tr("grammar.soon")}</span>
                    </div>
                  );
                const pct = Math.round((x.done / x.lessons) * 100);
                return (
                  <Link key={x.id} href={`/ielts/grammar/${x.slug}`} className={cn(card, "flex min-w-0 flex-col gap-1.5 break-words p-3 hover:border-primary sm:p-4")}>
                    <b>{x.name_en}</b>
                    <span className="text-[13px] text-muted-foreground sm:text-sm">
                      {sub ? `${sub} · ` : ""}
                      {x.band_chip ? fill(tr("grammar.band"), { b: x.band_chip }) : ""}
                    </span>
                    <span className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-muted" aria-hidden>
                      <span className="block h-full rounded-full bg-success" style={{ width: `${pct}%` }} />
                    </span>
                    <span className="text-sm text-muted-foreground">{fill(tr("grammar.lessonsDone"), { x: x.done, n: x.lessons })}</span>
                    {x.mastered && <span className={cn(chip, chipTone.ok)}>{tr("grammar.mastered")}</span>}
                  </Link>
                );
              })}
            </div>
          )}
          {tier.sets.length > 0 && (
            <div className="flex flex-col gap-1.5 rounded-2xl border bg-secondary/60 p-4">
              <b>{tr("grammar.sets")}</b>
              <span className="text-sm text-muted-foreground">{fill(tr("grammar.setsHint"), { n: tier.sets.length })}</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {tier.sets.map((s, i) =>
                  s.unlocked ? (
                    <Link key={s.id} href={`/ielts/grammar/sets/${s.id}`} className={cn(chip, "min-h-11 px-3 text-sm sm:min-h-9", s.done ? chipTone.ok : chipTone.new, "hover:ring-1 hover:ring-primary")}>
                      {s.done && "✓ "}
                      {fill(tr("grammar.set"), { n: i + 1 })}
                    </Link>
                  ) : (
                    <span key={s.id} title={tr("grammar.setLocked")} aria-disabled className={cn(chip, "min-h-11 px-3 text-sm sm:min-h-9", chipTone.muted)}>
                      <Lock className="size-3" aria-label={tr("grammar.setLocked")} />
                      {fill(tr("grammar.set"), { n: i + 1 })}
                    </span>
                  ),
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
