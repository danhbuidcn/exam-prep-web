"use client";

import Link from "next/link";
import { useEffect, useState, useTransition, type FormEvent } from "react";
import { AlertTriangle, Check } from "lucide-react";
import { Button, buttonVariants, Input, Label } from "@/shared/ui";
import { t, type MessageKey } from "@exam-prep/i18n";
import { requestResetCode, resetPassword, type ResetResult } from "@/features/auth";
import { AuthShell } from "./auth-form";

const RESEND_SECONDS = 60;
type Field = "email" | "code" | "pw" | "pw2";
type Step = "email" | "code" | "done";

const BANNERS: MessageKey[] = ["errCodeExpired", "errCodeLocked", "errOffline"];

function FieldError({ id, error }: { id: string; error?: MessageKey }) {
  return error ? (
    <p id={id} role="alert" className="text-sm text-destructive">
      {t("vi", error)}
    </p>
  ) : null;
}

export function ResetPasswordFlow() {
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<{ key: MessageKey; field?: Field } | null>(null);
  const [wait, setWait] = useState(0);
  const [pending, start] = useTransition();

  useEffect(() => {
    if (wait <= 0) return;
    const timer = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  // Runs a server action; a failed call (no network) shows the offline message.
  const call = (fn: () => Promise<ResetResult>, onOk: (res: ResetResult) => void) =>
    start(async () => {
      let res: ResetResult;
      try {
        res = await fn();
      } catch {
        setError({ key: "errOffline", field: step === "email" ? "email" : undefined });
        return;
      }
      if (res.error) setError({ key: res.error, field: res.field });
      else {
        setError(null);
        onOk(res);
      }
    });

  const sendCode = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const sentTo = String(form.get("email") ?? "").trim();
    call(
      () => requestResetCode(form),
      () => {
        setEmail(sentTo);
        setStep("code");
        setWait(RESEND_SECONDS);
      },
    );
  };

  const resend = () => {
    const form = new FormData();
    form.set("email", email);
    call(
      () => requestResetCode(form),
      () => setWait(RESEND_SECONDS),
    );
  };

  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    form.set("email", email);
    call(
      () => resetPassword(form),
      () => setStep("done"),
    );
  };

  if (step === "done")
    return (
      <AuthShell>
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Check className="size-6" aria-hidden />
          </span>
          <h1 className="text-2xl font-semibold">{t("vi", "resetDoneTitle")}</h1>
          <p className="text-sm text-muted-foreground">{t("vi", "resetDoneText")}</p>
          <Link href="/" className={`${buttonVariants()} h-10 w-full text-base`}>
            {t("vi", "enterApp")}
          </Link>
        </div>
      </AuthShell>
    );

  const back = (
    <nav className="flex flex-wrap justify-between gap-2 border-t pt-4 text-sm text-muted-foreground">
      <Link href="/login" className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
        {t("vi", "backToLogin")}
      </Link>
    </nav>
  );

  if (step === "email")
    return (
      <AuthShell>
        <form className="space-y-5" onSubmit={sendCode} noValidate>
          <h1 className="text-center text-2xl font-semibold">{t("vi", "forgotTitle")}</h1>
          <p className="text-center text-sm text-muted-foreground">{t("vi", "forgotIntro")}</p>
          <div className="space-y-1.5">
            <Label htmlFor="email">{t("vi", "email")}</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder={t("vi", "emailPlaceholder")}
              className="h-10"
              aria-invalid={error?.field === "email"}
            />
            <FieldError id="email-error" error={error?.field === "email" ? error.key : undefined} />
          </div>
          <Button type="submit" className="h-10 w-full text-base" disabled={pending}>
            {t("vi", "sendCode")}
          </Button>
        </form>
        {back}
      </AuthShell>
    );

  const banner = error && BANNERS.includes(error.key) ? error.key : null;
  const dead = banner === "errCodeExpired" || banner === "errCodeLocked";
  const fieldError = (f: Field) => (error?.field === f ? error.key : undefined);
  return (
    <AuthShell>
      <h1 className="text-center text-2xl font-semibold">{t("vi", "codeTitle")}</h1>
      <p className="text-center text-sm text-muted-foreground">
        {t("vi", "codeSentBefore")}
        <b className="text-foreground">{email}</b>
        {t("vi", "codeSentAfter")}
      </p>
      {banner && (
        <div role="alert" className="flex items-start gap-3 rounded-lg bg-warning/10 p-3 text-sm">
          <AlertTriangle className="size-5 shrink-0 text-warning" aria-hidden />
          <span>{t("vi", banner)}</span>
        </div>
      )}
      <form className="space-y-5" onSubmit={save} noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="code">{t("vi", "codeLabel")}</Label>
          <Input
            id="code"
            name="code"
            inputMode="numeric"
            maxLength={6}
            autoComplete="one-time-code"
            className="h-10"
            aria-invalid={error?.field === "code"}
          />
          <FieldError id="code-error" error={fieldError("code")} />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw">{t("vi", "newPassword")}</Label>
          <Input id="pw" name="pw" type="password" autoComplete="new-password" className="h-10" aria-invalid={error?.field === "pw"} />
          <FieldError id="pw-error" error={fieldError("pw")} />
          <p className="text-xs text-muted-foreground">{t("vi", "resetPasswordHint")}</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pw2">{t("vi", "confirmPassword")}</Label>
          <Input id="pw2" name="pw2" type="password" autoComplete="new-password" className="h-10" aria-invalid={error?.field === "pw2"} />
          <FieldError id="pw2-error" error={fieldError("pw2")} />
        </div>
        <FieldError id="reset-error" error={error && !error.field && !banner ? error.key : undefined} />
        <Button type="submit" className="h-10 w-full text-base" disabled={pending || dead}>
          {t("vi", banner === "errOffline" ? "retry" : "savePassword")}
        </Button>
      </form>
      <Button
        type="button"
        variant={dead ? "outline" : "ghost"}
        className="h-10 w-full text-base"
        disabled={pending || wait > 0}
        onClick={resend}
      >
        {wait > 0 ? t("vi", "resendWait").replace("{n}", String(wait)) : t("vi", "resendCode")}
      </Button>
      {back}
    </AuthShell>
  );
}
