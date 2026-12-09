"use client";

import { StateCard, stateBtn } from "@/components/ui/state-card";
import { t } from "@exam-prep/i18n";

export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="mx-auto max-w-md pt-[10vh]">
      <StateCard
        tone="warn"
        title={t("vi", "state.errorTitle")}
        body={t("vi", "state.errorBody")}
        action={
          <button type="button" onClick={reset} className={stateBtn.outline}>
            {t("vi", "state.retry")}
          </button>
        }
      />
    </div>
  );
}
