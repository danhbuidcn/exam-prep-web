import Link from "next/link";
import type { HistoryItem } from "@exam-prep/core";
import type { ListResult } from "@exam-prep/shared";
import { callApi } from "@/shared/server";
import { ListFrame, type ListFilterDef } from "@/shared/ui";
import { ListRow, ListRows, ListTag } from "@/shared/ui";
import { frameStateOf, listApiPath } from "@/shared/lib";
import { clock, fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { Search } from "./library-shared";

const HISTORY_PAGE = 10;

export async function History({ locale, query }: { locale: Locale; query: Search }) {
  const tr = (key: string) => t(locale, key);
  const result = await callApi<ListResult<HistoryItem>>("GET", listApiPath("/ielts/history", query, ["mode", "skill"]));
  if (result.total === 0 && !result.q && !Object.keys(result.filters).length)
    return <p className="text-muted-foreground">{tr("ieltsHistoryEmpty")}</p>;
  const filters: ListFilterDef[] = [
    {
      key: "mode",
      label: tr("list.f.mode"),
      options: [
        { value: "exam", label: tr("ieltsExamLabel") },
        { value: "practice", label: tr("ieltsPracticeLabel") },
        { value: "full", label: tr("ieltsFullLabel") },
      ],
    },
    {
      key: "skill",
      label: tr("list.f.skill"),
      options: [
        { value: "reading", label: tr("ieltsReading") },
        { value: "listening", label: tr("ieltsListening") },
      ],
    },
  ];
  return (
    <ListFrame
      locale={locale}
      placeholder={tr("list.search.history")}
      filters={filters}
      facets={result.facets}
      state={frameStateOf(result, HISTORY_PAGE)}
      total={result.total}
      defaultSize={HISTORY_PAGE}
    >
      <ListRows>
        {result.items.map((item) => (
          <ListRow
            key={item.id}
            title={item.title ?? "—"}
            href={`/ielts/${item.skill}/${item.test_ref}/result?attempt=${item.id}`}
            sub={`${new Date(item.submitted_at!).toLocaleDateString(locale)} · ${tr(item.mode === "exam" ? "ieltsExamLabel" : item.parts.length ? "ieltsPracticeLabel" : "ieltsFullLabel")}${item.elapsed_seconds ? ` · ${clock(item.elapsed_seconds)}` : ""}`}
            tags={
              <ListTag tone="primary">
                {item.band !== null
                  ? `${tr("ieltsBand")} ${item.band.toFixed(1)}`
                  : fill(tr("ieltsResultScore"), { a: item.raw_score ?? 0, b: item.max_score ?? 0 })}
              </ListTag>
            }
            right={
              <Link
                className="text-sm font-medium text-primary-text"
                href={`/ielts/${item.skill}/${item.test_ref}/result?attempt=${item.id}`}
              >
                {tr("ieltsView")} →
              </Link>
            }
          />
        ))}
      </ListRows>
    </ListFrame>
  );
}
