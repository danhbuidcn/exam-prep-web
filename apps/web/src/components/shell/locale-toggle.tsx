"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { t, type Locale } from "@exam-prep/i18n";
import { setLocaleAction } from "./actions";

export function LocaleToggle({ locale }: { locale: Locale }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div role="group" aria-label={t(locale, "language")} className="inline-flex rounded-lg bg-muted p-0.5 text-xs">
      {(["vi", "en"] as const).map((l) => (
        <button
          key={l}
          type="button"
          disabled={pending}
          aria-pressed={l === locale}
          onClick={() =>
            start(async () => {
              await setLocaleAction(l);
              router.refresh();
            })
          }
          className={cn(
            "rounded-md px-2 py-1 font-semibold uppercase transition-colors",
            l === locale ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {l}
        </button>
      ))}
    </div>
  );
}
