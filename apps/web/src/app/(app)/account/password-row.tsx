"use client";

import { useState } from "react";
import { LockIcon } from "lucide-react";
import { EditDialog } from "@/components/ui/edit-dialog";
import { ListRow } from "@/components/ui/list-group";
import { t, type Locale } from "@/lib/i18n";
import { PasswordForm } from "./password-form";

/** Phone: "Change password" row that opens the password form in a dialog; "Done" submits it. */
export function PasswordRow({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false);
  const tr = (key: string) => t(locale, key);
  return (
    <>
      <ListRow icon={LockIcon} label={tr("changePassword")} ariaHaspopup="dialog" onClick={() => setOpen(true)} />
      <EditDialog
        open={open}
        onOpenChange={setOpen}
        title={tr("changePassword")}
        closeLabel={tr("cancel")}
        doneLabel={tr("done")}
        onDone={() => (document.getElementById("password-dialog-form") as HTMLFormElement | null)?.requestSubmit()}
      >
        <p className="text-xs text-muted-foreground">{tr("passwordHint")}</p>
        <PasswordForm locale={locale} id="password-dialog-form" hideSubmit onSaved={() => setOpen(false)} />
      </EditDialog>
    </>
  );
}
