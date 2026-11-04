"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t, type Locale } from "@/lib/i18n";
import { changePassword, type AuthResult } from "../../(auth)/actions";

export function PasswordForm({ locale }: { locale: Locale }) {
  const [result, setResult] = useState<AuthResult>({});
  const [pending, start] = useTransition();
  return (
    <form
      className="max-w-sm space-y-4 rounded-2xl border bg-card p-6"
      onSubmit={(e) => {
        e.preventDefault();
        const el = e.currentTarget;
        const form = new FormData(el);
        start(async () => {
          const res = (await changePassword(form)) ?? {};
          setResult(res);
          if (res.info) el.reset();
        });
      }}
    >
      <h2 className="text-lg font-semibold">{t(locale, "changePassword")}</h2>
      <div className="space-y-1.5">
        <Label htmlFor="password">{t(locale, "newPassword")}</Label>
        <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="h-10" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="confirm">{t(locale, "confirmPassword")}</Label>
        <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="h-10" />
      </div>
      {result.error && <p role="alert" className="text-sm text-destructive">{t(locale, result.error)}</p>}
      {result.info && <p role="status" className="text-sm text-primary">{t(locale, result.info)}</p>}
      <Button type="submit" className="h-10" disabled={pending}>{t(locale, "savePassword")}</Button>
    </form>
  );
}
