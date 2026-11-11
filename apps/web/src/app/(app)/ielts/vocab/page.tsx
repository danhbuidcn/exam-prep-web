import { unstable_rethrow } from "next/navigation";
import { callApi, getProfile } from "@/lib/api";
import { t, toLocale, type Locale } from "@/lib/i18n";
import { DeckHeader, DecksView } from "@/components/vocab/decks-view";
import { LibraryView } from "@/components/vocab/library-view";
import { MyWordsView } from "@/components/vocab/my-words";
import { LinkSwitch, LoadError, WordCard } from "@/components/vocab/parts";
import { CollocView, IdeasView, PhrasalView } from "@/components/vocab/phrases-view";
import { libraryQuery, type LibraryFilter } from "@/components/vocab/query";
import { TodayStrip } from "@/components/vocab/today-strip";
import type { Collocation, Deck, Idea, LibraryItem, MyIdea, MyWordsPage, PhrasalVerb, Today } from "@/components/vocab/types";

type Search = { tab?: string; q?: string; cefr?: string; topic?: string; deck?: string };
type Tab = "lib" | "decks" | "colloc" | "phrasal" | "ideas" | "mine";

const TABS: Tab[] = ["lib", "decks", "colloc", "phrasal", "ideas", "mine"];
// 3 top tabs; the route keeps 6 `?tab=` values and the sub switch only changes that value.
const GROUPS: { key: string; tabs: Tab[] }[] = [
  { key: "library", tabs: ["lib", "decks"] },
  { key: "phrases", tabs: ["colloc", "phrasal", "ideas"] },
  { key: "mine", tabs: ["mine"] },
];
const tabHref = (tab: Tab) => (tab === "lib" ? "/ielts/vocab" : `/ielts/vocab?tab=${tab}`);
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

export default async function VocabPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const locale = toLocale((await getProfile()).locale);
  const tr = (key: string) => t(locale, key);
  const tab: Tab = TABS.includes(query.tab as Tab) ? (query.tab as Tab) : "lib";
  const group = GROUPS.find((g) => g.tabs.includes(tab))!;
  const self = `/ielts/vocab?${new URLSearchParams(query as Record<string, string>)}`;

  let today: Today = { due: 0, fresh: 0, aiAvailable: false };
  let body: React.ReactNode;
  try {
    const todayPromise = callApi<Today>("GET", "/ielts/vocab/today");
    [today, body] = await Promise.all([todayPromise, tabBody(tab, query, locale, todayPromise)]);
  } catch (error) {
    unstable_rethrow(error);
    body = <LoadError locale={locale} href={self} />;
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">{tr("vocab.title")}</h1>
      <TodayStrip today={today} locale={locale} />
      <LinkSwitch
        label={tr("vocab.title")}
        items={GROUPS.map((g) => ({ href: tabHref(g.tabs[0]), label: tr(`vocab.tab.${g.key}`), active: g === group }))}
      />
      {group.tabs.length > 1 && (
        <LinkSwitch label={tr(`vocab.tab.${group.key}`)} items={group.tabs.map((x) => ({ href: tabHref(x), label: tr(`vocab.sub.${x}`), active: x === tab }))} />
      )}
      {body}
    </div>
  );
}

/** Loads the data of one tab and renders it. */
async function tabBody(tab: Tab, query: Search, locale: Locale, todayPromise: Promise<Today>): Promise<React.ReactNode> {
  const grid = "grid gap-3 md:grid-cols-2 xl:grid-cols-3";
  switch (tab) {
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
      const { items } = await callApi<{ items: Collocation[] }>("GET", "/ielts/vocab/collocations");
      return <CollocView key={query.topic ?? ""} items={items} topic={query.topic} locale={locale} />;
    }
    case "phrasal": {
      const { items } = await callApi<{ items: PhrasalVerb[] }>("GET", "/ielts/vocab/phrasal-verbs");
      return <PhrasalView items={items} locale={locale} />;
    }
    case "ideas": {
      const { ideas, mine } = await callApi<{ ideas: Idea[]; mine: MyIdea[] }>("GET", "/ielts/vocab/ideas");
      return <IdeasView ideas={ideas} mine={mine} locale={locale} />;
    }
    case "mine": {
      const [page, today] = await Promise.all([callApi<MyWordsPage>("GET", "/ielts/vocab/words"), todayPromise]);
      return <MyWordsView initial={page} aiAvailable={today.aiAvailable} locale={locale} />;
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
