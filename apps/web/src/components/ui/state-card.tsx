import "./state-card.css";
import { Sprout } from "./sprout";
import { cn } from "@/lib/utils";

/** Primary / secondary pill for the action slot of a `StateCard` (52px tall, as in the mockup). */
export const stateBtn = {
  primary: "inline-flex min-h-13 items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground hover:bg-primary/85",
  outline: "inline-flex min-h-13 items-center justify-center gap-2 rounded-full border bg-card px-6 text-base font-semibold hover:bg-muted",
};

/** Empty / error card (mockup `rd-state`): sprout picture, one sentence saying what to do, at most one button. `warn` = amber, for errors. */
export function StateCard({ tone = "ok", title, body, action, className }: { tone?: "ok" | "warn"; title: string; body: string; action?: React.ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col items-center gap-2.5 rounded-[20px] border bg-card px-5 py-7 text-center shadow-(--elev-card)", className)}>
      <Sprout size={88} tone={tone} />
      <h2 className="text-lg font-bold leading-[26px]">{title}</h2>
      <p className="text-muted-foreground">{body}</p>
      {action && <div className="mt-1">{action}</div>}
    </section>
  );
}

/** Loading placeholder: three shimmering lines. Parent decides the wrapper (card or page). */
export function StateSkeleton({ className }: { className?: string }) {
  return (
    <div className={cn("state-skel", className)} aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}
