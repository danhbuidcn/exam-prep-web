"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/edit-dialog";
import { clearContentCache } from "@/lib/content-cache";
import { t, type Locale } from "@exam-prep/i18n";
import { deleteAccountAction } from "../api/account-actions";

export function DeleteAccount({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const [failed, setFailed] = useState(false);
  const [pending, start] = useTransition();
  const tr = (key: string) => t(locale, key);
  return (
    <>
      <Button
        type="button"
        variant="dangerOutline"
        size="form"
        onClick={() => {
          setFailed(false);
          setOpen(true);
        }}
      >
        {tr("deleteAccount")}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={tr("deleteAccount")}
        heading={tr("deleteTitle")}
        body={tr("deleteBody")}
        closeLabel={tr("close")}
        cancelLabel={tr("cancel")}
        confirmLabel={tr("deleteConfirm")}
        danger
        pending={pending}
        error={failed ? tr("deleteFailed") : undefined}
        onConfirm={() =>
          start(async () => {
            clearContentCache();
            const res = await deleteAccountAction();
            if (res?.failed) setFailed(true);
          })
        }
      />
    </>
  );
}
