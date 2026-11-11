import Link from "next/link";
import { requireUser } from "@/lib/db/session";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { DeleteAccount } from "./delete-account";
import { PasswordForm } from "./password-form";

export default async function AccountPage() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  const locale = toLocale(profile.locale);
  const row = "flex flex-col justify-between gap-4 border-t py-3 sm:flex-row sm:items-center";
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold max-lg:sr-only">{t(locale, "account")}</h1>
      <section className="rounded-2xl border bg-card px-5">
        <div className={`${row} border-t-0`}>
          <div>
            <p className="font-medium">{t(locale, "email")}</p>
            <p className="text-xs text-muted-foreground">{t(locale, "emailHint")}</p>
          </div>
          <span className="truncate text-muted-foreground">{user.email}</span>
        </div>
        <div className={row}>
          <div>
            <p className="font-medium">{t(locale, "changePassword")}</p>
            <p className="text-xs text-muted-foreground">{t(locale, "passwordHint")}</p>
          </div>
          <PasswordForm locale={locale} />
        </div>
      </section>
      <section className="rounded-2xl border bg-card px-5">
        <h2 className="pb-2 pt-4 text-lg font-semibold">{t(locale, "yourRights")}</h2>
        <div className={row}>
          <p className="font-medium">{t(locale, "termsLink")}</p>
          <Button render={<Link href="/terms" />} variant="outline">{t(locale, "view")}</Button>
        </div>
        <div className={row}>
          <p className="font-medium">{t(locale, "privacyLink")}</p>
          <Button render={<Link href="/privacy" />} variant="outline">{t(locale, "view")}</Button>
        </div>
        <div className={row}>
          <p className="font-medium">{t(locale, "deleteAccount")}</p>
          <DeleteAccount locale={locale} />
        </div>
      </section>
    </div>
  );
}
