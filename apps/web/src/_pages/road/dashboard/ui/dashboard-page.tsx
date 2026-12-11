import Link from "next/link";
import { ArrowRight, Flame, Target } from "lucide-react";
import type { DashboardHeader, ResumeCard, TodayView } from "@exam-prep/core";
import { BlockError, band, card, settle } from "@/entities/study-plan";
import { SuggestionCard, type Suggestion } from "./suggestion-card";
import { TodayTasksCard } from "./today-tasks";
import { callApi, getProfile, getProgressSummary } from "@/shared/server";
import { fill } from "@/shared/lib";
import { t, toLocale, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

function suggestionsFor(header: DashboardHeader, locale: Locale): Suggestion[] {
  const out: Suggestion[] = [];
  if (header.tier === "pre") {
    out.push({
      id: "foundation",
      title: t(locale, "dashboard.tipFoundationTitle"),
      body: t(locale, "dashboard.tipFoundationBody"),
      action: { label: t(locale, "dashboard.tipFoundationTry"), href: "/ielts/mock-tests?tab=topic" },
      links: [
        { label: t(locale, "kind.grammar"), href: "/ielts/grammar" },
        { label: t(locale, "kind.vocab_new"), href: "/ielts/vocab" },
        { label: t(locale, "kind.dictation"), href: "/ielts/dictation" },
      ],
    });
  }
  if (!header.hasPlacement) {
    out.push({
      id: "placement",
      title: t(locale, "dashboard.tipPlacementTitle"),
      body: t(locale, "dashboard.tipPlacementBody"),
      action: { label: t(locale, "diagnostic.start"), href: "/ielts/diagnostic" },
    });
  }
  return out;
}

function Greeting({
  header,
  streak,
  metToday,
  locale,
}: {
  header: DashboardHeader;
  streak: number | null;
  metToday: boolean;
  locale: Locale;
}) {
  const date = new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${header.today}T00:00:00Z`));
  return (
    <section className={cn(card, "space-y-4 p-4 md:p-6")} data-testid="greeting">
      <div>
        <h1 className="text-2xl font-semibold">
          {header.name ? fill(t(locale, "dashboard.hello"), { name: header.name }) : t(locale, "dashboard.helloAnon")}
        </h1>
        <p className="text-sm text-muted-foreground">
          {date}
          {header.daysToExam != null && ` · ${fill(t(locale, "dashboard.daysToExam"), { n: header.daysToExam })}`}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-muted p-3">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Flame className="size-4 text-warning" aria-hidden />
            {t(locale, metToday ? "goal.metToday" : "dashboard.streak")}
          </p>
          <p className="mt-1 text-lg font-semibold">{streak == null ? "—" : fill(t(locale, "dashboard.streakDays"), { n: streak })}</p>
        </div>
        <div className="rounded-2xl bg-muted p-3">
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Target className="size-4 text-primary-text" aria-hidden />
            {t(locale, "dashboard.band")}
          </p>
          <p className="mt-1 text-lg font-semibold" data-testid="band-pair">
            {band(header.predicted)} → {band(header.target)}
          </p>
          {header.estimated && <p className="text-xs text-muted-foreground">{t(locale, "band.selfDeclared")}</p>}
        </div>
      </div>
    </section>
  );
}

export async function DashboardPage() {
  const [profile, header, plan, resume, progress] = await Promise.all([
    getProfile(),
    settle(callApi<DashboardHeader>("GET", "/ielts/dashboard")),
    settle(callApi<TodayView>("GET", "/ielts/road/today")),
    settle(callApi<{ resume: ResumeCard | null }>("GET", "/ielts/resume")),
    settle(getProgressSummary()),
  ]);
  const locale = toLocale(profile.locale);
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(280px,360px)] lg:grid-rows-[auto_auto_1fr] lg:items-start lg:gap-6">
      <div className="lg:col-start-2 lg:row-start-1">
        {header ? (
          <Greeting header={header} streak={progress?.streak ?? null} metToday={progress?.goal.met ?? false} locale={locale} />
        ) : (
          <BlockError locale={locale} href="/ielts/dashboard" />
        )}
      </div>
      <div className="lg:col-start-1 lg:row-span-3 lg:row-start-1">
        {plan ? (
          <TodayTasksCard plan={plan} locale={locale} resume={resume?.resume} />
        ) : (
          <BlockError locale={locale} href="/ielts/dashboard" />
        )}
      </div>
      {header && (
        <div className="empty:hidden lg:col-start-2 lg:row-start-2">
          <SuggestionCard suggestions={suggestionsFor(header, locale)} locale={locale} />
        </div>
      )}
      <Link
        href="/ielts/stats"
        className={cn(
          card,
          "flex min-h-11 items-center justify-between p-4 text-sm font-semibold text-primary-text hover:bg-muted lg:col-start-2 lg:row-start-3",
        )}
      >
        {t(locale, "dashboard.seeStats")}
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
