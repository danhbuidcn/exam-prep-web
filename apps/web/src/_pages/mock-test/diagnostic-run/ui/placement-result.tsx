import type { ReactNode } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { PlacementOutcome } from "@exam-prep/core";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { SKILL_CODE } from "../model/use-placement-run";
import type { Skill } from "../model/diagnostic-flow";
import { btnOutline, btnPrimary } from "./placement-buttons";

type Props = {
  locale: Locale;
  header: ReactNode;
  outcome: PlacementOutcome;
  skipped: Skill[];
  pending: boolean;
  restart: () => void;
  updatePlan: () => void;
};

export function PlacementResult({ locale, header, outcome, skipped, pending, restart, updatePlan }: Props) {
  const tr = (key: string) => t(locale, key);
  const card = (skill: Skill) => {
    const result = outcome[skill];
    return (
      <div className="rounded-2xl border bg-card p-4" data-testid={`result-${skill}`}>
        <p className="text-sm text-muted-foreground">{tr(`skill.${SKILL_CODE[skill]}`)}</p>
        <p className="text-2xl font-semibold">{result ? result.band.toFixed(1) : tr("diagnostic.noBand")}</p>
        {!result && skipped.includes(skill) && (
          <p className="text-xs text-muted-foreground">{fill(tr("diagnostic.skipped"), { skill: tr(`skill.${SKILL_CODE[skill]}`) })}</p>
        )}
      </div>
    );
  };
  return (
    <div className="flex min-h-screen flex-col">
      {header}
      <main className="mx-auto w-full max-w-xl space-y-4 p-4 sm:p-8" data-testid="placement-result">
        <h1 className="text-2xl font-semibold">{tr("diagnostic.resultTitle")}</h1>
        <div className="rounded-[20px] bg-primary/10 p-5 text-center">
          <p className="text-sm text-muted-foreground">{tr("diagnostic.estimate")}</p>
          <p className="text-5xl font-bold">{outcome.overall == null ? tr("diagnostic.noBand") : outcome.overall.toFixed(1)}</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {card("reading")}
          {card("listening")}
        </div>
        <p className="text-sm text-muted-foreground">{tr("diagnostic.resultNote")}</p>
        <div className="rounded-2xl border border-dashed p-4">
          <p className="font-medium">{tr("diagnostic.fourSkills")}</p>
          <p className="text-sm text-muted-foreground">{tr("diagnostic.fourSkillsBody")}</p>
        </div>
        <div className="flex flex-wrap justify-end gap-2">
          <button type="button" className={btnOutline} onClick={restart} disabled={pending}>
            {tr("diagnostic.retake")}
          </button>
          <button type="button" className={btnPrimary} onClick={updatePlan} disabled={pending}>
            {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {tr("diagnostic.update")}
            <ArrowRight className="size-4" aria-hidden />
          </button>
        </div>
      </main>
    </div>
  );
}
