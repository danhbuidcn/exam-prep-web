"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { t, type Locale } from "@/lib/i18n";
import { deleteAccountAction } from "./actions";

export function DeleteAccount({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  return (
    <>
      <Button type="button" variant="destructive" onClick={() => { setFailed(false); setOpen(true); }}>{t(locale, "deleteAccount")}</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t(locale, "deleteTitle")}</DialogTitle>
            <DialogDescription>{t(locale, "deleteBody")}</DialogDescription>
          </DialogHeader>
          {failed && <p role="alert" className="text-sm text-destructive">{t(locale, "deleteFailed")}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" disabled={pending} onClick={() => setOpen(false)}>{t(locale, "cancel")}</Button>
            <Button
              type="button"
              variant="destructive"
              disabled={pending}
              onClick={() => start(async () => { const res = await deleteAccountAction(); if (res?.failed) setFailed(true); })}
            >
              {t(locale, "deleteConfirm")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
