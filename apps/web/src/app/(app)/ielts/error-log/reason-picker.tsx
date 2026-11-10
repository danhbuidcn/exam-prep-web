"use client";

import { useState, useTransition } from "react";
import { ERROR_REASONS, type ErrorReason } from "@exam-prep/shared";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { t, type Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { setReasonAction } from "../actions";

export function ReasonPicker({ attemptId, questionId, current, auto, locale }: { attemptId: string; questionId: string; current: ErrorReason; auto: boolean; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const [open, setOpen] = useState(false);
  const [pending, run] = useTransition();
  const choose = (reason: ErrorReason | null) => run(async () => { await setReasonAction(attemptId, questionId, reason); setOpen(false); });
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="h-9 rounded-full px-3 text-sm font-medium text-primary-text">{tr("errChange")}</button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{tr("errChange")}</DialogTitle></DialogHeader>
          <div className="space-y-2">
            {ERROR_REASONS.map((r) => (
              <button key={r} type="button" disabled={pending} onClick={() => choose(r)} className={cn("h-12 w-full rounded-2xl border-2 px-4 text-left", r === current && !auto ? "border-primary bg-primary/10" : "border-border")}>
                {tr(`errReason_${r}`)}
              </button>
            ))}
            {!auto && <button type="button" disabled={pending} onClick={() => choose(null)} className="h-12 w-full rounded-2xl px-4 text-left text-muted-foreground">{tr("errReset")}</button>}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
