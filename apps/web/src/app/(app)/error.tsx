"use client";

import { StateCard, stateBtn } from "@/components/ui/state-card";
import { t } from "@/lib/i18n";

/** Any page of the app that throws while rendering: one calm card with a retry (Q39e). The app shell stays. */
export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md pt-[10vh]">
      <StateCard
        tone="warn"
        title={t("vi", "state.errorTitle")}
        body={t("vi", "state.errorBody")}
        action={<button type="button" onClick={reset} className={stateBtn.outline}>{t("vi", "state.retry")}</button>}
      />
    </div>
  );
}
