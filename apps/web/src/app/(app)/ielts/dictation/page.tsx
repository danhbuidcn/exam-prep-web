import type { ListResult } from "@exam-prep/shared";
import { callApi, getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { TOPICS } from "@/lib/i18n-s3/shared";
import { LessonCard, type DictationListItem } from "@/components/dictation/lesson-card";
import { ListFrame, type ListFilterDef } from "@/components/list/list-frame";
import { ListGrid } from "@/components/list/list-card";
import { frameStateOf, levelOptions, listApiPath, type SearchParams } from "@/components/list/server";

const PAGE_SIZE = 12;

/** F7 list (L9): search, level + topic filters, 12 lessons per page (docs/specs/design/lists.md). */
export default async function DictationListPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const [result, profile] = await Promise.all([
    callApi<ListResult<DictationListItem>>("GET", listApiPath("/ielts/dictation-list", query, ["level", "topic"])),
    getProfile(),
  ]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const filters: ListFilterDef[] = [
    { key: "level", label: tr("list.f.level"), options: levelOptions(["A1", "A2", "B1"]) },
    { key: "topic", label: tr("list.f.topic"), options: TOPICS.map((v) => ({ value: v, label: tr(`topic.${v}`) })) },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{tr("dictation.title")}</h1>
      {result.total === 0 && !result.q && !Object.keys(result.filters).length ? (
        <p className="rounded-2xl border bg-card p-6 text-center text-muted-foreground">{tr("dictation.empty")}</p>
      ) : (
        <ListFrame locale={locale} placeholder={tr("list.search.dictation")} filters={filters} facets={result.facets} state={frameStateOf(result, PAGE_SIZE)} total={result.total} defaultSize={PAGE_SIZE}>
          <ListGrid>
            {result.items.map((it) => <LessonCard key={it.id} item={it} locale={locale} />)}
          </ListGrid>
        </ListFrame>
      )}
    </div>
  );
}
