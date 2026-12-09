import Link from "next/link";
import { ImpromptuTabs } from "@/components/ws/impromptu-tabs";
import type { ImpromptuHistory } from "@/components/ws/types";
import { band } from "@/components/ws/result-parts";
import { WsHeader, card, chip, primaryBtn } from "@/components/ws/ws-header";
import { callApi, getProfile } from "@/lib/api";
import { t, toLocale } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";
import { DEFAULT_TIMEZONE } from "@exam-prep/shared";

export async function ImpromptuHistoryPage() {
  const [profile, { items }] = await Promise.all([getProfile(), callApi<{ items: ImpromptuHistory }>("GET", "/ielts/impromptu/history")]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  return (
    <div className="min-h-screen">
      <WsHeader exit={{ label: tr("s4.impTitle"), href: "/ielts/impromptu" }} title={tr("s4.history")} />
      <div className="mx-auto max-w-2xl space-y-3 px-4 py-6">
        <ImpromptuTabs active="history" locale={locale} />
        <h1 className="sr-only">{tr("s4.history")}</h1>
        {items.length === 0 ? (
          <div className={cn(card, "flex flex-col items-center gap-3 py-10 text-center")}>
            <p className="text-muted-foreground">{tr("s4.histEmpty")}</p>
            <Link href="/ielts/impromptu" className={primaryBtn}>
              {tr("s4.spin")}
            </Link>
          </div>
        ) : (
          <ul className="space-y-2">
            {items.map((x) => (
              <li key={x.id}>
                <Link
                  href={x.status === "recording" ? `/ielts/impromptu/run/${x.id}` : `/ielts/feedback/speaking/${x.id}`}
                  className={cn(card, "flex items-center gap-3 py-3 hover:border-primary/50")}
                >
                  <span className="min-w-0 flex-1">
                    <b className="block truncate">{x.topic}</b>
                    <span className="text-sm text-muted-foreground">
                      {new Date(x.createdAt).toLocaleDateString(locale === "vi" ? "vi-VN" : "en-GB", { timeZone: DEFAULT_TIMEZONE })} · Part{" "}
                      {x.part}
                    </span>
                  </span>
                  {x.band !== null ? (
                    <b className="tabular-nums">
                      {tr("s4.band")} {band(x.band)}
                    </b>
                  ) : (
                    <span className={cn(chip, "text-muted-foreground")}>
                      {x.status === "recording" ? tr("s4.unfinished") : tr("s4.st.grading")}
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
