import { unstable_rethrow } from "next/navigation";
import { callApi, getProfile } from "@/lib/api";
import { t, toLocale, type Locale } from "@/lib/i18n";
import { DeckHeader, DecksView } from "@/components/vocab/decks-view";
import type { ListResult } from "@exam-prep/shared";
import { listApiPath } from "@/components/list/server";
import { type GroupCard, type GroupList, type OverviewWithAi, type RootCard } from "@/components/vocab/group-types";
import { GroupsRail, GroupsTab, type GroupsView } from "@/components/vocab/groups-tab";
import { LibraryView } from "@/components/vocab/library-view";
import { MyWordsView } from "@/components/vocab/my-words";
import { LinkSwitch, LoadError, WordCard } from "@/components/vocab/parts";
import { IdeasView } from "@/components/vocab/phrases-view";
import { COLLOC_FILTERS, CollocList, PHRASAL_FILTERS, PhrasalList } from "@/components/vocab/phrase-lists";
import { libraryQuery, MY_WORDS_FILTERS, type LibraryFilter } from "@/components/vocab/query";
import { ReviewTab } from "@/components/vocab/review-tab";
import { TodayBlock } from "@/components/vocab/today-block";
import type { Collocation, Deck, Idea, LibraryItem, MyIdea, MyWordsList, PhrasalVerb } from "@/components/vocab/types";

type Search = { tab?: string; q?: string; cefr?: string; topic?: string; deck?: string; type?: string; status?: string; page?: string; size?: string; use?: string; source?: string; kind?: string };
type Tab = "groups" | "roots" | "review" | "mine" | "lib" | "decks" | "colloc" | "phrasal" | "ideas";

// 5 top tabs (F9; Roots is its own tab since 2026-12-07). The F1 lists (decks, collocations, phrasal verbs, ideas) stay under Library until the owner decides where they go.
const TABS: Tab[] = ["groups", "roots", "review", "mine", "lib", "decks", "colloc", "phrasal", "ideas"];
const TOP: { key: "groups" | "roots" | "review" | "mine" | "lib"; tabs: Tab[] }[] = [
  { key: "groups", tabs: ["groups"] },
  { key: "roots", tabs: ["roots"] },
  { key: "review", tabs: ["review"] },
  { key: "mine", tabs: ["mine"] },
  { key: "lib", tabs: ["lib", "decks", "colloc", "phrasal", "ideas"] },
];
const tabHref = (tab: Tab) => (tab === "groups" ? "/ielts/vocab" : `/ielts/vocab?tab=${tab}`);
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const GROUP_FILTERS = ["type", "cefr", "topic", "status"];

export default async function VocabPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const locale = toLocale((await getProfile()).locale);
  const tr = (key: string) => t(locale, key);
  const tab: Tab = TABS.includes(query.tab as Tab) ? (query.tab as Tab) : "groups";
  const top = TOP.find((g) => g.tabs.includes(tab))!;
  const self = `/ielts/vocab?${new URLSearchParams(Object.entries(query).filter(([, v]) => v) as [string, string][])}`;

  let body: React.ReactNode;
  let rail: React.ReactNode = null;
  try {
    if (tab === "groups" || tab === "roots") {
      const roots = tab === "roots";
      const [list, overview, result] = await Promise.all([
        callApi<GroupList>("GET", "/ielts/vocab/groups"),
        callApi<OverviewWithAi>("GET", "/ielts/vocab/overview"),
        callApi<ListResult<GroupCard | RootCard>>("GET", listApiPath(roots ? "/ielts/vocab/root-list" : "/ielts/vocab/group-list", query, roots ? ["cefr", "status"] : GROUP_FILTERS)),
      ]);
      const view: GroupsView = roots
        ? { mode: "roots", result: result as ListResult<RootCard> }
        : { mode: "groups", result: result as ListResult<GroupCard> };
      body = (
        <>
          <TodayBlock list={list} overview={overview} locale={locale} />
          <Tabs top={top} tab={tab} locale={locale} />
          <GroupsTab view={view} locale={locale} />
        </>
      );
      rail = <GroupsRail overview={overview} locale={locale} />;
    } else {
      body = (
        <>
          <Tabs top={top} tab={tab} locale={locale} />
          {await tabBody(tab, query, locale)}
        </>
      );
    }
  } catch (error) {
    unstable_rethrow(error);
    body = <LoadError locale={locale} href={self} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{tr("vocab.title")}</h1>
      <div className={rail ? "grid gap-5 xl:grid-cols-[minmax(0,1fr)_300px]" : undefined}>
        <div className="flex min-w-0 flex-col gap-4">{body}</div>
        {rail}
      </div>
    </div>
  );
}

function Tabs({ top, tab, locale }: { top: (typeof TOP)[number]; tab: Tab; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  return (
    <>
      <LinkSwitch label={tr("vocab.title")} items={TOP.map((g) => ({ href: tabHref(g.tabs[0]), label: tr(`grp.tab.${g.key}`), active: g === top }))} />
      {top.tabs.length > 1 && (
        <LinkSwitch label={tr("grp.tab.lib")} items={top.tabs.map((x) => ({ href: tabHref(x), label: tr(`grp.libSub.${x}`), active: x === tab }))} />
      )}
    </>
  );
}

/** Loads the data of one tab (everything except the group list) and renders it. */
async function tabBody(tab: Tab, query: Search, locale: Locale): Promise<React.ReactNode> {
  const grid = "grid gap-3 md:grid-cols-2 xl:grid-cols-3";
  switch (tab) {
    case "review": {
      const overview = await callApi<OverviewWithAi>("GET", "/ielts/vocab/overview");
      return <ReviewTab overview={overview} locale={locale} />;
    }
    case "decks": {
      const { decks } = await callApi<{ decks: Deck[] }>("GET", "/ielts/vocab/decks");
      const deck = query.deck ? decks.find((d) => d.id === query.deck) : undefined;
      if (deck) {
        const { words } = await callApi<{ words: LibraryItem[] }>("GET", `/ielts/vocab/decks/${deck.id}`);
        return (
          <div className="flex flex-col gap-4">
            <DeckHeader deck={deck} locale={locale} />
            <div className={grid}>{words.map((w) => <WordCard key={w.id} word={w} locale={locale} source="deck" />)}</div>
          </div>
        );
      }
      return <DecksView decks={decks} locale={locale} />;
    }
    case "colloc": {
      const result = await callApi<ListResult<Collocation>>("GET", listApiPath("/ielts/vocab/collocation-list", query, COLLOC_FILTERS));
      return <CollocList result={result} locale={locale} />;
    }
    case "phrasal": {
      const result = await callApi<ListResult<PhrasalVerb>>("GET", listApiPath("/ielts/vocab/phrasal-list", query, PHRASAL_FILTERS));
      return <PhrasalList result={result} locale={locale} />;
    }
    case "ideas": {
      const { ideas, mine } = await callApi<{ ideas: Idea[]; mine: MyIdea[] }>("GET", "/ielts/vocab/ideas");
      return <IdeasView ideas={ideas} mine={mine} locale={locale} />;
    }
    case "mine": {
      const [page, settings] = await Promise.all([callApi<MyWordsList>("GET", listApiPath("/ielts/vocab/words", query, MY_WORDS_FILTERS)), callApi<{ aiAvailable: boolean }>("GET", "/ielts/vocab/today")]);
      return <MyWordsView initial={page} aiAvailable={settings.aiAvailable} locale={locale} />;
    }
    default: {
      const filter: LibraryFilter = {
        q: (query.q ?? "").slice(0, 60),
        cefr: LEVELS.includes(query.cefr ?? "") ? query.cefr! : "",
        topic: /^[a-z]+$/.test(query.topic ?? "") ? query.topic! : "",
      };
      const [{ levels }, initial] = await Promise.all([
        callApi<{ levels: Record<string, number> }>("GET", "/ielts/vocab/levels"),
        callApi<{ total: number; words: LibraryItem[] }>("GET", libraryQuery(filter)),
      ]);
      return <LibraryView locale={locale} filter={filter} levels={levels} initial={initial} />;
    }
  }
}
