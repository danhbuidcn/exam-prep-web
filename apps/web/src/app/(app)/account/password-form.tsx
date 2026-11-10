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
      className="flex w-full flex-col gap-1.5 sm:w-60"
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
      <div className="space-y-1">
        <Label htmlFor="password" className="text-xs text-muted-foreground">{t(locale, "newPassword")}</Label>
        <Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className="h-10" />
      </div>
      <div className="space-y-1">
        <Label htmlFor="confirm" className="text-xs text-muted-foreground">{t(locale, "confirmPassword")}</Label>
        <Input id="confirm" name="confirm" type="password" required minLength={8} autoComplete="new-password" className="h-10" />
      </div>
      {result.error && <p role="alert" className="text-xs text-destructive">{t(locale, result.error)}</p>}
      {result.info && <p role="status" className="text-xs text-primary-text">{t(locale, result.info)}</p>}
      <Button type="submit" className="mt-2 h-10 self-start" disabled={pending}>{t(locale, "savePassword")}</Button>
    </form>
  );
}
