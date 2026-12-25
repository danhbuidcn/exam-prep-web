import { STATS_RANGES, type StatsRange, type StatsView } from "@exam-prep/core";
import { BlockError, settle } from "@/entities/study-plan";
import { callApi, getProfile } from "@/shared/server";
import { t, toLocale } from "@exam-prep/i18n";
import { StatsRangeSelect } from "./stats-range-select";
import { ActivityBlock, BandBlock, BandChart, TypesBlock } from "./stats-progress";
import { MasteryBlock, RecentBlock, VocabBlock } from "./stats-words";
import { WsBlock, XpBlock } from "./stats-xp";

export async function StatsPage({ searchParams }: { searchParams: Promise<{ range?: string }> }) {
  const { range: raw } = await searchParams;
  const range: StatsRange = (STATS_RANGES as readonly string[]).includes(raw ?? "") ? (raw as StatsRange) : "month";
  const [profile, s] = await Promise.all([getProfile(), settle(callApi<StatsView>("GET", `/ielts/stats?range=${range}`))]);
  const locale = toLocale(profile.locale);
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl font-semibold max-md:block md:sr-only">{t(locale, "stats.title")}</h1>
        <StatsRangeSelect range={range} locale={locale} />
      </div>
      {!s ? (
        <BlockError locale={locale} href={`/ielts/stats?range=${range}`} />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <ActivityBlock s={s} locale={locale} />
          <BandBlock s={s} locale={locale} />
          <BandChart s={s} locale={locale} />
          <TypesBlock s={s} locale={locale} />
          <WsBlock s={s} locale={locale} />
          <XpBlock s={s} locale={locale} />
          <VocabBlock s={s} locale={locale} />
          <MasteryBlock s={s} locale={locale} />
          <RecentBlock s={s} locale={locale} />
        </div>
      )}
    </div>
  );
}
