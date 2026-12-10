import Link from "next/link";
import { ERROR_REASONS } from "@exam-prep/shared";
import { getIeltsErrorLog, getProfile } from "@/shared/server";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { frameStateOf, listApiPath, cn } from "@/shared/lib";
import { t, toLocale } from "@exam-prep/i18n";
import { WsMistakesView } from "./writing-speaking-mistakes";
import { ParaphraseMap } from "./paraphrase-map";
import { ErrorItemCard } from "./error-item-card";
import { ErrorSummary } from "./error-summary";

type Search = { tab?: string; skill?: string; reason?: string; page?: string; q?: string; size?: string };
const PAGE_SIZE = 10;
const pill = (active: boolean) =>
  cn(
    "shrink-0 whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium",
    active ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
  );

export async function ErrorLogPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const [profile, { items, list }] = await Promise.all([
    getProfile(),
    getIeltsErrorLog(listApiPath("/ielts/error-log", query, ["skill", "reason"])),
  ]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const tab = query.tab === "map" || query.tab === "ws" ? query.tab : "wrong";
  const filters: ListFilterDef[] = [
    {
      key: "skill",
      label: tr("list.f.skill"),
      options: (["reading", "listening"] as const).map((v) => ({ value: v, label: tr(`ielts${v[0].toUpperCase()}${v.slice(1)}`) })),
    },
    { key: "reason", label: tr("list.f.error"), options: ERROR_REASONS.map((v) => ({ value: v, label: tr(`errReason_${v}`) })) },
  ];
  const href = (over: Search) => {
    const next = new URLSearchParams(tab !== "wrong" ? { tab } : {});
    for (const [k, v] of Object.entries(over)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    return `/ielts/error-log${next.size ? `?${next}` : ""}`;
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">{tr("errTitle")}</h1>
      <nav className="flex w-fit max-w-full gap-1 overflow-x-auto scroll-fade-x rounded-full border bg-card p-1">
        <Link href={href({ tab: undefined })} className={pill(tab === "wrong")}>
          {tr("errTabWrong")}
        </Link>
        <Link href={href({ tab: "map" })} className={pill(tab === "map")}>
          {tr("errTabMap")}
        </Link>
        <Link href={href({ tab: "ws" })} className={pill(tab === "ws")}>
          {tr("errTabWs")}
        </Link>
      </nav>

      {tab === "ws" && <WsMistakesView locale={locale} query={query} />}

      {tab === "map" && <ParaphraseMap items={items} empty={tr("errMapEmpty")} />}

      {tab === "wrong" && items.length === 0 && (
        <div className="space-y-3 py-10 text-center">
          <p className="text-muted-foreground">{tr("errEmpty")}</p>
          <Link href="/ielts/mock-tests" className="inline-block rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground">
            {tr("nav.mock-tests")}
          </Link>
        </div>
      )}

      {tab === "wrong" && items.length > 0 && (
        <>
          <ErrorSummary items={items} tr={tr} />

          <ListFrame
            locale={locale}
            placeholder={tr("list.search.errors")}
            filters={filters}
            facets={list.facets}
            state={frameStateOf(list, PAGE_SIZE)}
            total={list.total}
            defaultSize={PAGE_SIZE}
          >
            <ul className="space-y-3">
              {list.items.map((item) => (
                <ErrorItemCard key={`${item.attemptId}-${item.questionId}`} item={item} locale={locale} />
              ))}
            </ul>
          </ListFrame>
        </>
      )}
    </div>
  );
}
