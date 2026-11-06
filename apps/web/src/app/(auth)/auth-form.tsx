"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t, type Locale, type MessageKey } from "@/lib/i18n";
import type { AuthResult } from "./actions";

export function AuthForm({
  title,
  submit,
  action,
  withPassword = true,
  withConsents = false,
  withConsents = false,
  next,
  links,
  locale = "vi",
}: {
  title: MessageKey;
  submit: MessageKey;
  action: (form: FormData) => Promise<AuthResult>;
  withPassword?: boolean;
  withConsents?: boolean;
  withConsents?: boolean;
  next?: string;
  links: { href: string; label: MessageKey }[];
  locale?: Locale;
}) {
  const [result, setResult] = useState<AuthResult>({});
  const [pending, start] = useTransition();
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-primary/10 via-background to-primary/5 p-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
          <GraduationCap className="size-7" aria-hidden />
        </span>
        <p className="text-lg font-semibold">Exam Prep</p>
        <p className="text-sm text-muted-foreground">{t(locale, "appTagline")}</p>
      </div>
      <form
        className="w-full max-w-sm space-y-5 rounded-2xl border bg-card p-8 shadow-lg shadow-primary/5"
        onSubmit={(e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          start(async () => setResult((await action(form)) ?? {}));
        }}
      >
        <h1 className="text-center text-2xl font-semibold">{t(locale, title)}</h1>
        {next && <input type="hidden" name="next" value={next} />}
        <div className="space-y-1.5">
          <Label htmlFor="email">{t(locale, "email")}</Label>
          <Input id="email" name="email" type="email" required autoComplete="email" placeholder={t(locale, "emailPlaceholder")} className="h-10" />
        </div>
        {withPassword && (
          <div className="space-y-1.5">
            <Label htmlFor="password">{t(locale, "password")}</Label>
            <Input id="password" name="password" type="password" required autoComplete="current-password" placeholder="••••••••" className="h-10" />
          </div>
        )}
        {withConsents && (
          <div className="space-y-3 text-sm">
            <label className="flex items-start gap-2">
              <input type="checkbox" name="terms" className="mt-1 size-4 accent-primary" />
              <span>
                {t(locale, "agreeTo")}{" "}
                <Link href="/terms" target="_blank" rel="noopener" className="font-medium text-primary hover:underline">{t(locale, "termsTitle")}</Link>{" "}
                {t(locale, "and")}{" "}
                <Link href="/privacy" target="_blank" rel="noopener" className="font-medium text-primary hover:underline">{t(locale, "privacyTitle")}</Link>
              </span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" name="voice" className="mt-1 size-4 accent-primary" />
              <span>
                {t(locale, "voiceConsent")}
                <span className="block text-xs text-muted-foreground">{t(locale, "voiceConsentHint")}</span>
              </span>
            </label>
          </div>
        )}
        {withConsents && (
          <div className="space-y-3 text-sm">
            <label className="flex items-start gap-2">
              <input type="checkbox" name="terms" className="mt-1 size-4 accent-primary" />
              <span>
                {t(locale, "consentTermsBefore")}
                <Link href="/terms" target="_blank" className="font-medium text-primary hover:underline">{t(locale, "termsLink")}</Link>
                {t(locale, "consentAnd")}
                <Link href="/privacy" target="_blank" className="font-medium text-primary hover:underline">{t(locale, "privacyLink")}</Link>
              </span>
            </label>
            <label className="flex items-start gap-2">
              <input type="checkbox" name="voice" className="mt-1 size-4 accent-primary" />
              <span>{t(locale, "consentVoice")}</span>
            </label>
          </div>
        )}
        {result.error && <p role="alert" className="text-sm text-destructive">{t(locale, result.error)}</p>}
        {result.info && <p role="status" className="text-sm text-muted-foreground">{t(locale, result.info)}</p>}
        <Button type="submit" className="h-10 w-full text-base" disabled={pending}>{t(locale, submit)}</Button>
        <nav className="flex flex-wrap justify-between gap-2 border-t pt-4 text-sm text-muted-foreground">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="font-medium text-primary hover:underline">{t(locale, l.label)}</Link>
          ))}
        </nav>
      </form>
    </main>
  );
}
