import Link from "next/link";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";
import { t, type Locale } from "@exam-prep/i18n";
import { card, chip, type WsMistakes } from "@/features/writing-speaking";
import { cn, fill, frameStateOf, listApiPath, type SearchParams } from "@/shared/lib";
import { callApi } from "@/shared/server";
import { ListFrame, type ListFilterDef } from "@/shared/ui";

const fmtDate = (iso: string, locale: Locale) =>
  new Date(iso).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: DEFAULT_TIMEZONE,
  });

const WS_MISTAKES_PAGE = 10;

export async function WsMistakesView({ locale, query }: { locale: Locale; query: SearchParams }) {
  const tr = (key: string) => t(locale, key);
  const data = await callApi<WsMistakes>("GET", listApiPath("/ielts/feedback/mistakes", query, ["skill"]));
  if (!data.types) return <p className="py-10 text-center text-muted-foreground">{tr("writingSpeaking.wsEmpty")}</p>;
  const filters: ListFilterDef[] = [
    {
      key: "skill",
      label: tr("list.f.skill"),
      options: [
        { value: "writing", label: tr("writingSpeaking.write") },
        { value: "speaking", label: tr("writingSpeaking.speak") },
      ],
    },
  ];
  return (
    <div className="space-y-3">
      <p className="font-medium">{fill(tr("writingSpeaking.wsSummary"), { n: data.types, m: data.fixes })}</p>
      <ListFrame
        locale={locale}
        placeholder={tr("list.search.wsMistakes")}
        filters={filters}
        facets={data.facets}
        state={frameStateOf(data, WS_MISTAKES_PAGE)}
        total={data.total}
        defaultSize={WS_MISTAKES_PAGE}
      >
        <div className="grid gap-3 md:grid-cols-2" data-testid="list-rows">
          {data.items.map((m) => (
            <article key={m.id} data-testid="list-row" className={cn(card, "space-y-2")}>
              <div className="flex flex-wrap items-center gap-2">
                <span className={cn(chip, "text-muted-foreground")}>
                  {tr(m.skill === "writing" ? "writingSpeaking.write" : "writingSpeaking.speak")}
                </span>
                <b>{m.type}</b>
                <span className="ml-auto text-sm font-semibold tabular-nums">{fill(tr("writingSpeaking.times"), { n: m.count })}</span>
              </div>
              <p className="text-xs text-muted-foreground">
                {tr(`writingSpeaking.crit.${m.criterion}`)} · {fill(tr("writingSpeaking.lastSeen"), { d: fmtDate(m.last_seen_at, locale) })}
              </p>
              {m.last_quote && (
                <p className="text-sm">
                  <del className="text-destructive">{m.last_quote}</del> → <ins className="text-success no-underline">{m.last_fix}</ins>
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {m.grammarTopic && (
                  <Link
                    href={`/ielts/grammar/${m.grammarTopic}`}
                    className={cn(chip, "border-success/40 text-success hover:bg-success/10")}
                  >
                    {fill(tr("writingSpeaking.grammarLesson"), { name: m.type })}
                  </Link>
                )}
                <Link
                  href={m.grammarTopic ? `/ielts/grammar/${m.grammarTopic}` : `/ielts/mock-tests?skill=${m.skill}`}
                  className="text-sm font-semibold text-primary-text hover:underline"
                >
                  {tr("writingSpeaking.practiceNow")} →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </ListFrame>
    </div>
  );
}
