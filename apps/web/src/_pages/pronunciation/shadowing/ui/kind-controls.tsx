import Link from "next/link";
import { Segmented } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { OwnAudioForm } from "./own-audio-form";
import { TABS, type useShadowingFilters } from "../model/use-shadowing-filters";

const chipCls = (on: boolean) =>
  cn(
    "inline-flex min-h-9 shrink-0 items-center whitespace-nowrap rounded-full border px-3.5 text-sm font-medium max-md:min-h-11",
    on ? "border-primary bg-primary/10 text-primary-text" : "bg-card hover:border-primary/60",
  );

export function KindControls({ filters, locale }: { filters: ReturnType<typeof useShadowingFilters>; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { tab, counts, tabHref, short, sort, part, go } = filters;
  return (
    <>
      <nav aria-label={tr("shadowing.kinds")} className="-mx-1 overflow-x-auto scroll-fade-x px-1">
        <div className="inline-flex gap-0.5 rounded-lg bg-muted p-[3px]">
          {TABS.filter((k) => k === "all" || k === "saved" || k === "user" || k === tab || (counts[k] ?? 0) > 0).map((k) => (
            <Link
              key={k}
              href={tabHref(k)}
              aria-current={tab === k ? "page" : undefined}
              className={cn(
                "inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-md px-3 text-sm font-medium max-md:min-h-11",
                tab === k ? "bg-card text-primary-text shadow-[0_1px_2px_rgba(0,0,0,.08)]" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tr(`shadowing.kind.${k}`)} <small className="text-xs text-muted-foreground tabular-nums">{counts[k] ?? 0}</small>
            </Link>
          ))}
        </div>
      </nav>
      {tab !== "all" && tab !== "user" && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            role="switch"
            aria-checked={short}
            onClick={() => go({ short: short ? null : "1" })}
            className={chipCls(short)}
          >
            {tr("shadowing.short")}
          </button>
          <Segmented
            label={tr("shadowing.sort.label")}
            value={sort}
            options={[
              ["new", tr("shadowing.sort.new")],
              ["short", tr("shadowing.sort.short")],
              ["level", tr("shadowing.sort.level")],
            ]}
            onChange={(v) => go({ sort: v === "new" ? null : v })}
          />
          {tab === "speaking_mock" && (
            <Segmented
              label={tr("shadowing.part")}
              value={part}
              options={[
                ["all", tr("shadowing.allParts")],
                ["1", "Part 1"],
                ["2", "Part 2"],
                ["3", "Part 3"],
              ]}
              onChange={(v) => go({ part: v === "all" ? null : v })}
            />
          )}
        </div>
      )}
      {tab === "user" && <OwnAudioForm locale={locale} />}
    </>
  );
}
