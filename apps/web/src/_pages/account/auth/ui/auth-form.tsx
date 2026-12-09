"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import { Eye, EyeOff, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { t, type Locale, type MessageKey } from "@exam-prep/i18n";
import { signInWithGoogle, type AuthResult } from "@/features/auth";

export function AuthForm({
  title,
  submit,
  action,
  withPassword = true,
  withConsents = false,
  next,
  google = false,
  links,
  locale = "vi",
}: {
  title: MessageKey;
  submit: MessageKey;
  action: (form: FormData) => Promise<AuthResult>;
  withPassword?: boolean;
  withConsents?: boolean;
  next?: string;
  google?: boolean;
  links: { href: string; label: MessageKey }[];
  locale?: Locale;
}) {
  const [result, setResult] = useState<AuthResult>({});
  const [pending, start] = useTransition();
  const [showPassword, setShowPassword] = useState(false);
  const run = (fn: (form: FormData) => Promise<AuthResult>) => (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => setResult((await fn(form)) ?? {}));
  };
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-6 bg-gradient-to-br from-primary/10 via-background to-primary/5 p-4">
      <div className="flex flex-col items-center gap-2 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-md">
          <GraduationCap className="size-7" aria-hidden />
        </span>
        <p className="text-lg font-semibold">Exam Prep</p>
        <p className="text-sm text-muted-foreground">{t(locale, "appTagline")}</p>
      </div>
      <div className="w-full max-w-sm space-y-5 rounded-2xl border bg-card p-6 shadow-lg shadow-primary/5 sm:p-8">
        <form className="space-y-5" onSubmit={run(action)}>
          <h1 className="text-center text-2xl font-semibold">{t(locale, title)}</h1>
          {next && <input type="hidden" name="next" value={next} />}
          <div className="space-y-1.5">
            <Label htmlFor="email">{t(locale, "email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder={t(locale, "emailPlaceholder")}
              className="h-10"
            />
          </div>
          {withPassword && (
            <div className="space-y-1.5">
              <Label htmlFor="password">{t(locale, "password")}</Label>
              <div className="relative">
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete={withConsents ? "new-password" : "current-password"}
                  placeholder="••••••••"
                  className="h-10 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={t(locale, showPassword ? "hidePassword" : "showPassword")}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {showPassword ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />}
                </button>
              </div>
            </div>
          )}
          {withConsents && (
            <div className="space-y-3 text-sm">
              <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
                <input type="checkbox" name="terms" className="mt-0.5 size-5 shrink-0 accent-primary" />
                <span>
                  {t(locale, "consentTermsBefore")}
                  <Link href="/terms" target="_blank" className="font-medium text-primary-text hover:underline">
                    {t(locale, "termsLink")}
                  </Link>
                  {t(locale, "consentAnd")}
                  <Link href="/privacy" target="_blank" className="font-medium text-primary-text hover:underline">
                    {t(locale, "privacyLink")}
                  </Link>
                </span>
              </label>
              <label className="flex min-h-11 cursor-pointer items-start gap-3 py-1">
                <input type="checkbox" name="voice" className="mt-0.5 size-5 shrink-0 accent-primary" />
                <span>{t(locale, "consentVoice")}</span>
              </label>
            </div>
          )}
          {result.error && (
            <p role="alert" className="text-sm text-destructive">
              {t(locale, result.error)}
            </p>
          )}
          {result.info && (
            <p role="status" className="text-sm text-muted-foreground">
              {t(locale, result.info)}
            </p>
          )}
          <Button type="submit" className="h-10 w-full text-base" disabled={pending}>
            {t(locale, submit)}
          </Button>
        </form>
        {google && (
          <form className="space-y-3" onSubmit={run(signInWithGoogle)}>
            {next && <input type="hidden" name="next" value={next} />}
            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" />
              {t(locale, "orDivider")}
              <span className="h-px flex-1 bg-border" />
            </div>
            <Button type="submit" variant="outline" className="h-10 w-full gap-2 text-base" disabled={pending}>
              <GoogleMark />
              {t(locale, "continueWithGoogle")}
            </Button>
            <p className="text-center text-xs text-muted-foreground">
              {t(locale, "googleConsentNote")}
              <Link href="/terms" target="_blank" className="text-primary-text hover:underline">
                {t(locale, "termsLink")}
              </Link>
              {t(locale, "consentAnd")}
              <Link href="/privacy" target="_blank" className="text-primary-text hover:underline">
                {t(locale, "privacyLink")}
              </Link>
            </p>
          </form>
        )}
        <nav className="flex flex-wrap justify-between gap-2 border-t pt-4 text-sm text-muted-foreground">
          {links.map((l) => (
            <Link key={l.href} href={l.href} className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
              {t(locale, l.label)}
            </Link>
          ))}
        </nav>
      </div>
    </main>
  );
}

function GoogleMark() {
  return (
    <svg viewBox="0 0 48 48" className="size-5" aria-hidden>
      <path
        fill="#FFC107"
        d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"
      />
      <path
        fill="#FF3D00"
        d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"
      />
      <path
        fill="#4CAF50"
        d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"
      />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}
