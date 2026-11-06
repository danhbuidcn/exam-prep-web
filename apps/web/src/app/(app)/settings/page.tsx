import { requireUser } from "@/lib/db/session";
import { getProfile } from "@/lib/profile/repo";
import { t, toLocale } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { signOut } from "../../(auth)/actions";
import { PasswordForm } from "./password-form";

export default async function SettingsPage() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  const locale = toLocale(profile.locale);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t(locale, "settings")}</h1>
      <section className="rounded-2xl border bg-card px-5">
        <h2 className="pb-2 pt-4 text-lg font-semibold">{t(locale, "account")}</h2>
        <div className="flex items-center justify-between gap-4 border-t py-3">
          <div>
            <p className="font-medium">{t(locale, "email")}</p>
            <p className="text-xs text-muted-foreground">{t(locale, "emailHint")}</p>
          </div>
          <span className="truncate text-muted-foreground">{user.email}</span>
        </div>
        <div className="flex flex-col justify-between gap-4 border-t py-3 sm:flex-row sm:items-center">
          <div>
            <p className="font-medium">{t(locale, "changePassword")}</p>
            <p className="text-xs text-muted-foreground">{t(locale, "passwordHint")}</p>
          </div>
          <PasswordForm locale={locale} />
        </div>
        <div className="flex items-center justify-between gap-4 border-t py-3">
          <p className="font-medium">{t(locale, "signOut")}</p>
          <form action={signOut}>
            <Button type="submit" variant="destructive">{t(locale, "signOut")}</Button>
          </form>
        </div>
      </section>
    </div>
  );
}
