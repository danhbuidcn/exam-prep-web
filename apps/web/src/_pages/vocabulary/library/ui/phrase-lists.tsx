import type { ListResult } from "@exam-prep/shared";
import { ListFrame, type ListFilterDef } from "@/components/list/list-frame";
import { ListRow, ListRows, ListTag } from "@/components/list/list-card";
import { frameStateOf, levelOptions } from "@/components/list/server";
import { TOPICS } from "@/shared/config";
import { fill } from "@/lib/format";
import { t, type Locale } from "@exam-prep/i18n";
import { SaveButton } from "@/components/vocab/parts";
import type { Collocation, PhrasalVerb } from "@/components/vocab/types";

export const PHRASE_PAGE_SIZE = 10;
export const COLLOC_FILTERS = ["topic", "cefr"];
export const PHRASAL_FILTERS = ["type", "use"];

export function CollocList({ result, locale }: { result: ListResult<Collocation>; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const filters: ListFilterDef[] = [
    { key: "topic", label: tr("list.f.topic"), options: TOPICS.map((v) => ({ value: v, label: tr(`topic.${v}`) })) },
    { key: "cefr", label: tr("list.f.cefr"), options: levelOptions(["A1", "A2", "B1", "B2"]) },
  ];
  return (
    <ListFrame
      locale={locale}
      placeholder={tr("list.search.colloc")}
      filters={filters}
      facets={result.facets}
      state={frameStateOf(result, PHRASE_PAGE_SIZE)}
      total={result.total}
      defaultSize={PHRASE_PAGE_SIZE}
    >
      <ListRows>
        {result.items.map((c) => (
          <ListRow
            key={c.id}
            title={c.phrase}
            sub={[c.meaning_vi, c.example].filter(Boolean).join(" · ")}
            tags={
              <>
                {c.topic && <ListTag>{tr(`topic.${c.topic}`)}</ListTag>}
                {c.cefr && <ListTag tone="primary">{c.cefr}</ListTag>}
              </>
            }
            right={<SaveButton kind="collocation" contentRef={c.id} text={c.phrase} userWordId={c.userWordId} locale={locale} />}
          />
        ))}
      </ListRows>
    </ListFrame>
  );
}

export function PhrasalList({ result, locale }: { result: ListResult<PhrasalVerb>; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const filters: ListFilterDef[] = [
    {
      key: "type",
      label: tr("list.f.type"),
      options: (["separable", "inseparable", "intransitive"] as const).map((v) => ({ value: v, label: tr(`vocab.ph.${v}`) })),
    },
    {
      key: "use",
      label: tr("list.f.use"),
      options: [
        { value: "writing_ok", label: tr("vocab.ph.writeSafe") },
        { value: "speaking_only", label: tr("vocab.ph.speakOnly") },
      ],
    },
  ];
  return (
    <ListFrame
      locale={locale}
      placeholder={tr("list.search.phrasal")}
      filters={filters}
      facets={result.facets}
      state={frameStateOf(result, PHRASE_PAGE_SIZE)}
      total={result.total}
      defaultSize={PHRASE_PAGE_SIZE}
    >
      <ListRows>
        {result.items.map((x) => {
          const sense = x.senses[0];
          return (
            <ListRow
              key={x.id}
              title={x.phrase}
              sub={[sense?.meaning_vi, sense?.example].filter(Boolean).join(" · ")}
              tags={
                <>
                  {x.type && <ListTag>{tr(`vocab.ph.${x.type}`)}</ListTag>}
                  {x.register === "writing_ok" && <ListTag tone="success">{tr("vocab.ph.tagWrite")}</ListTag>}
                  {x.register === "speaking_only" && (
                    <ListTag tone="warning">
                      {x.formal_alt ? fill(tr("vocab.ph.tagSpeak"), { w: x.formal_alt }) : tr("vocab.ph.tagSpeakPlain")}
                    </ListTag>
                  )}
                </>
              }
              right={<SaveButton kind="phrasal" contentRef={x.id} text={x.phrase} userWordId={x.userWordId} locale={locale} />}
            />
          );
        })}
      </ListRows>
    </ListFrame>
  );
}
