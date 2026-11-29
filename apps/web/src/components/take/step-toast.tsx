"use client";

import { fill } from "@/lib/format";
import { t, type Locale } from "@/lib/i18n";

/** "Moved to step 11 · Back": shown for a few seconds after moving forward so an accidental Enter is one click to undo. */
export function StepToast({ locale, step, onBack }: { locale: Locale; step: number; onBack: () => void }) {
  return (
    <div role="status" className="fixed inset-x-3 top-[4.25rem] z-30 mx-auto flex max-w-sm items-center justify-between gap-3 rounded-2xl bg-foreground px-4 py-2.5 text-sm text-background shadow-lg">
      <span>{fill(t(locale, "step.moved"), { n: step })}</span>
      <button type="button" onClick={onBack} className="min-h-9 rounded-lg px-2 font-bold underline underline-offset-2">
        {t(locale, "step.back")}
      </button>
    </div>
  );
}
