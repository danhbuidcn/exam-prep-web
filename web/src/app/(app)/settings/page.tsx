import { getProfile } from "@/lib/profile/repo";
import { t, toLocale } from "@/lib/i18n";
import { PasswordForm } from "./password-form";

export default async function SettingsPage() {
  const locale = toLocale((await getProfile()).locale);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{t(locale, "settings")}</h1>
      <PasswordForm locale={locale} />
    </div>
  );
}
