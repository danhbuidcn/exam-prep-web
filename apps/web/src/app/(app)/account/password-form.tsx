"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { t, type Locale } from "@/lib/i18n";
import { changePassword } from "../../(auth)/actions";

/**
 * New password + repeat + "Show password". Desktop shows its own "Save password" button;
 * on phones the dialog's "Done" submits the form by `id` (`hideSubmit`).
 */
export function PasswordForm({ locale, id, hideSubmit, onSaved }: { locale: Locale; id?: string; hideSubmit?: boolean; onSaved?: () => void }) {
  const [error, setError] = useState<string>();
  const [show, setShow] = useState(false);
  const [pending, start] = useTransition();
  const tr = (key: string) => t(locale, key);
  const field = (name: string, label: string) => (
    <label className="mt-3 block font-medium first:mt-1">
      {label}
      <Input
        name={name}
        type={show ? "text" : "password"}
        required
        minLength={8}
        autoComplete="new-password"
        aria-invalid={!!error}
        className="mt-1.5 h-12 rounded-lg bg-card px-3 dark:bg-card"
      />
    </label>
  );
  return (
    <form
      id={id}
      onSubmit={(e) => {
        e.preventDefault();
        const el = e.currentTarget;
        const form = new FormData(el);
        start(async () => {
          const res = (await changePassword(form)) ?? {};
          setError(res.error);
          if (res.info) {
            el.reset();
            toast.success(tr(res.info));
            onSaved?.();
          }
        });
      }}
    >
      {field("password", tr("newPassword"))}
      {field("confirm", tr("confirmPassword"))}
      {error && <p role="alert" className="mt-1.5 text-xs text-destructive">{tr(error)}</p>}
      <label className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2.5">
        <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} className="size-[18px] accent-primary" />
        {tr("showPassword")}
      </label>
      {!hideSubmit && (
        <div className="mt-2 flex justify-end">
          <Button type="submit" size="form" className="font-bold" disabled={pending}>{tr("savePassword")}</Button>
        </div>
      )}
    </form>
  );
}
