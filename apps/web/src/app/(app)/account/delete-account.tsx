"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { EditDialog } from "@/components/ui/edit-dialog";
import { t, type Locale } from "@/lib/i18n";
import { deleteAccountAction } from "./actions";

export function DeleteAccount({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  const tr = (key: string) => t(locale, key);
  return (
    <>
      <Button type="button" variant="dangerOutline" size="form" onClick={() => { setFailed(false); setOpen(true); }}>{tr("deleteAccount")}</Button>
      <EditDialog open={open} onOpenChange={setOpen} title={tr("deleteAccount")} closeLabel={tr("close")}>
        <p className="font-semibold">{tr("deleteTitle")}</p>
        <p className="mt-1 text-muted-foreground">{tr("deleteBody")}</p>
        {failed && <p role="alert" className="mt-2 text-sm text-destructive">{tr("deleteFailed")}</p>}
        <div className="mt-4 flex justify-end gap-2">
          <Button type="button" variant="card" size="form" disabled={pending} onClick={() => setOpen(false)}>{tr("cancel")}</Button>
          <Button
            type="button"
            variant="dangerOutline"
            size="form"
            disabled={pending}
            onClick={() => start(async () => { const res = await deleteAccountAction(); if (res?.failed) setFailed(true); })}
          >
            {tr("deleteConfirm")}
          </Button>
        </div>
      </EditDialog>
    </>
  );
}
