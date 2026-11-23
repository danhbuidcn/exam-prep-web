import { Flame } from "lucide-react";
import { goalShare, type DailyGoal } from "@exam-prep/core";
import { Bar, Ring } from "@/components/plan/shared";
import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";

/** "Today's goal" ring: XP today / goal; full and green once any item is done today. */
export function GoalRing({ goal, locale, size = 40 }: { goal: DailyGoal; locale: Locale; size?: number }) {
  const share = goalShare(goal);
  const label = fill(t(locale, "goal.label"), { x: goal.xpToday, y: goal.goalXp });
  return (
    <span role="img" aria-label={label} title={label} data-testid="goal-ring" data-met={goal.met}>
      <Ring value={share} size={size} done={goal.met} label={`${Math.round(share * 100)}%`} labelClassName="text-[10px]" />
    </span>
  );
}

/** Top bar below 1024px (the sidebar carries these on desktop): streak · level bar · today's goal ring. */
export function TopBar({ streak, xp, level, levelShare, goal, locale }: { streak: number; xp: number; level: number; levelShare: number; goal: DailyGoal; locale: Locale }) {
  return (
    <div className="sticky top-0 z-20 flex items-center gap-3 border-b bg-card px-4 py-2.5 lg:hidden" data-testid="top-bar">
      <span className="flex items-center gap-1 font-semibold" title={t(locale, "streak")}>
        <Flame className="size-[18px] text-warning" aria-hidden />
        {streak}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Bar value={levelShare * 100} />
        <small className="text-xs tabular-nums text-muted-foreground">
          {xp} XP · {t(locale, "level")} {level}
        </small>
      </div>
      <GoalRing goal={goal} locale={locale} />
    </div>
  );
}
