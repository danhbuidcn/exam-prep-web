"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { regeneratePlanAction } from "@/app/(app)/ielts/plan/actions";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** "Update my plan" (F6): rebuild the rest of this week now, without waiting for Monday. */
export function UpdatePlanButton({ locale, redirectTo, className }: { locale: Locale; redirectTo?: string; className?: string }) {
  const [pending, start] = useTransition();
  const router = useRouter();
  const run = () =>
    start(async () => {
      const { ok } = await regeneratePlanAction();
      if (!ok) {
        toast.error(t(locale, "plan.loadFailed"));
        return;
      }
      toast.success(t(locale, "plan.updated"));
      if (redirectTo) router.push(redirectTo);
      else router.refresh();
    });
  return (
    <button
      type="button"
      onClick={run}
      disabled={pending}
      className={cn("inline-flex min-h-11 items-center justify-center gap-2 rounded-full border bg-card px-5 text-sm font-semibold hover:bg-muted disabled:opacity-50", className)}
    >
      <RefreshCw className={cn("size-4", pending && "animate-spin")} aria-hidden />
      {t(locale, "plan.update")}
    </button>
  );
}
