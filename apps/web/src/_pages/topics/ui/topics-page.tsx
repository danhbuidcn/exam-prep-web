import Link from "next/link";
import { LIST_PAGE_SIZE, type ListResult } from "@exam-prep/shared";
import { callApi, getProfile } from "@/shared/server";
import { t, toLocale } from "@exam-prep/i18n";
import { Button, ListFrame, ListGrid, type ListFilterDef } from "@/shared/ui";
import { fill, frameStateOf, levelOptions, listApiPath, type SearchParams } from "@/shared/lib";


type TopicItem = { id: string; title: string; titleVi: string | null; cefr: string; topic: string | null; sentences: number };

export async function TopicsPage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const query = await searchParams;
  const [result, profile] = await Promise.all([
    callApi<ListResult<TopicItem>>("GET", listApiPath("/ielts/topics", query, ["level", "topic"])),
    getProfile(),
  ]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const topicOptions = Object.keys(result.facets?.topic ?? {})
    .filter((v) => v !== "all")
    .map((v) => ({ value: v, label: tr(`topics.group.${v}`) }));
  const filters: ListFilterDef[] = [
    { key: "level", label: tr("list.f.level"), options: levelOptions(["A1", "A2"]) },
    { key: "topic", label: tr("list.f.topic"), options: topicOptions },
  ];

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">{tr("topics.title")}</h1>
        <p className="text-sm text-muted-foreground">{tr("topics.lead")}</p>
      </div>
      <ListFrame
        locale={locale}
        placeholder={tr("topics.search")}
        filters={filters}
        facets={result.facets}
        state={frameStateOf(result, LIST_PAGE_SIZE)}
        total={result.total}
        defaultSize={LIST_PAGE_SIZE}
      >
        <ListGrid>
          {result.items.map((it) => (
            <article key={it.id} className="flex min-w-0 flex-col gap-2 rounded-2xl border bg-card p-4">
              <div className="flex items-center gap-2">
                <h2 className="min-w-0 truncate font-semibold">{locale === "vi" && it.titleVi ? it.titleVi : it.title}</h2>
                <span className="shrink-0 rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary-text">{it.cefr}</span>
              </div>
              <p className="text-sm text-muted-foreground">
                {[fill(tr("topics.sentences"), { n: it.sentences }), it.topic ? tr(`topics.group.${it.topic}`) : null]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
              <Button nativeButton={false} render={<Link href={`/ielts/topics/${it.id}`} />}>
                {tr("topics.start")}
              </Button>
            </article>
          ))}
        </ListGrid>
      </ListFrame>
    </div>
  );
}
