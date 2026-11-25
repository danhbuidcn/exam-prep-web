import "@/components/road/road.css";
import Link from "next/link";
import { ChevronLeft, Flag } from "lucide-react";
import type { RoadView } from "@exam-prep/core";
import { BlockError, settle } from "@/components/plan/shared";
import { stepName, tierName, type TierCode } from "@/components/road/helpers";
import { ItemRow } from "@/components/road/road-parts";
import { callApi, getProfile } from "@/lib/api";
import { fill } from "@/lib/format";
import { t, toLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const TIERS: TierCode[] = ["pre", "foundation", "format", "precision"];

/** The road as a list (F11): the current unit's steps as tiles, the current step's items, the tiers and milestones. */
export default async function RoadListPage() {
  const [profile, road] = await Promise.all([getProfile(), settle(callApi<RoadView>("GET", "/ielts/road"))]);
  const locale = toLocale(profile.locale);
  if (!road) return <BlockError locale={locale} href="/ielts/plan/week" />;
  const { header, current } = road;
  const unit = road.units.find((u) => u.key === current.key) ?? road.units[current.index - 1];
  const step = current.steps.find((s) => s.state === "current") ?? null;
  const msUnit = road.milestones[header.milestone - 1].unit;
  const pct = header.retrying ? unit.stepsDone * 10 : Math.min(100, Math.round(((current.index - 1 + unit.stepsDone / 10) / msUnit) * 100));
  return (
    <div className="road" style={{ margin: 0 }} data-testid="road-list">
      <div className="mx-auto flex max-w-3xl flex-col gap-3">
        <Link href="/ielts/plan" className="rback">
          <ChevronLeft className="size-[18px]" aria-hidden />
          {t(locale, "road.listBack")}
        </Link>
        <section className="rcard rwb">
          <small>{fill(t(locale, "road.listLeft"), { n: road.units.length - current.index + 1, b: road.milestones[3].band.toFixed(1) })}</small>
          <b className="rbig">
            {header.band.toFixed(1)} <span>→ {header.target.toFixed(1)}</span>
          </b>
          <p>{fill(t(locale, "road.listMilestone"), { m: header.milestone, b: header.milestoneBand.toFixed(1), u: current.index, n: msUnit })}</p>
          <span className="rbar">
            <i style={{ width: `${Math.max(pct, 3)}%` }} />
          </span>
        </section>
        <section className="rcard">
          <h2>{unit.retry ? `${fill(t(locale, "road.retryTag"), { m: unit.retry.m })} · ${unit.stepsDone}/10` : fill(t(locale, "road.listUnit"), { u: current.index, x: unit.stepsDone, y: 10 })}</h2>
          <div className="rwts">
            {current.steps.map((s) => (
              <div key={s.no} className={cn("rwt", s.state === "current" && "on", s.state === "locked" && "rest")}>
                <b>{s.type === "check" || s.type === "milestone" ? <Flag className="size-3.5" aria-hidden /> : s.retryOf ? s.index : s.no}</b>
                <small>{s.state === "done" ? t(locale, "road.aria.done") : `${s.done}/${s.total}`}</small>
              </div>
            ))}
          </div>
        </section>
        {step && (
          <section className="rcard">
            <small className="rcap">{t(locale, "road.listCurrent")}</small>
            <div className="rch sp">
              <h2>{stepName(locale, step)}</h2>
              <span className="chip">{fill(t(locale, "road.itemsOf"), { x: step.done, y: step.total })}</span>
            </div>
            <ul className="rwl">
              {step.items.map((item) => (
                <ItemRow key={item.id} item={item} suggested={item.id === step.items.find((i) => !i.done)?.id} locale={locale} />
              ))}
            </ul>
          </section>
        )}
        <section className="rcard">
          <h2>{fill(t(locale, "road.listTiers"), { n: road.units.length })}</h2>
          <ol className="rtiers">
            {TIERS.map((tier) => (
              <li key={tier} className={tier === unit.tier ? "on" : ""}>
                {tierName(locale, tier)}
                {tier === unit.tier && <small>{t(locale, "road.hereLabel")}</small>}
              </li>
            ))}
          </ol>
          <ol className="rmsl wide">
            {road.milestones.map((ms) => (
              <li key={ms.m} className={ms.current ? "on" : ""}>
                <span>{fill(t(locale, "road.milestoneItem"), { m: ms.m })}</span>
                <b>{ms.band.toFixed(1)}</b>
                <small>{fill(t(locale, "road.milestoneAfterShort"), { u: ms.unit })}</small>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
