"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/utils";
import { PROGRAMS, type Program } from "@/lib/nav";
import type { Locale } from "@/lib/i18n";
import { t } from "@/lib/i18n";
import { setProgramAction } from "./actions";

export function ProgramSwitch({ program, locale }: { program: Program; locale: Locale }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div
      role="group"
      aria-label={t(locale, "program")}
      className="inline-flex rounded-lg bg-muted p-0.5 text-sm"
    >
      {PROGRAMS.map((p) => (
        <button
          key={p}
          type="button"
          disabled={pending}
          aria-pressed={p === program}
          onClick={() =>
            start(async () => {
              await setProgramAction(p);
              router.push(`/${p}/dashboard`);
            })
          }
          className={cn(
            "rounded-md px-3 py-1 font-medium uppercase transition-colors",
            p === program ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
