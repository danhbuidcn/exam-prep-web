import Link from "next/link";
import { BookOpenIcon, ChevronRightIcon, CircleHelpIcon, LockIcon, MailIcon } from "lucide-react";
import { requireUser } from "@/lib/db/session";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ListGroup, ListRow } from "@/components/ui/list-group";
import { PageTitle, SectionCard, SettingRow } from "@/components/ui/section-card";
import { DeleteAccount } from "./delete-account";
import { PasswordForm } from "./password-form";
import { PasswordRow } from "./password-row";

/** Account: cards from 768px up, grouped list with dialogs on phones (mockup `accountPage`). */
export default async function AccountPage() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  const locale = toLocale(profile.locale);
  const tr = (key: string) => t(locale, key);
  const email = user.email ?? "";
  const view = (href: string) => (
    <Button nativeButton={false} render={<Link href={href} />} variant="card" size="form">
      {tr("view")}
      <ChevronRightIcon />
    </Button>
  );
  return (
    <div className="flex flex-col gap-4 md:gap-5">
      <PageTitle>{tr("account")}</PageTitle>

      <div className="flex flex-col gap-2 md:hidden">
        <div className="flex flex-col items-center gap-0.5 pb-3 pt-2">
          <span className="mb-2"><Avatar name={profile.display_name} email={email} size="lg" /></span>
          {profile.display_name && <b>{profile.display_name}</b>}
          <small className="text-muted-foreground">{email}</small>
        </div>
        <ListGroup label={tr("signIn")}>
          <ListRow icon={MailIcon} label={tr("email")} value={email} />
          <PasswordRow locale={locale} />
        </ListGroup>
        <ListGroup label={tr("help")}>
          <ListRow icon={CircleHelpIcon} label={tr("userGuide")} href="/account/guide" />
        </ListGroup>
        <ListGroup label={tr("yourRights")}>
          <ListRow icon={BookOpenIcon} label={tr("termsLink")} href="/terms" />
          <ListRow icon={LockIcon} label={tr("privacyLink")} href="/privacy" />
        </ListGroup>
        <ListGroup className="mt-2 px-4">
          <div className="flex items-center justify-between gap-3 py-3">
            <span className="font-medium">{tr("deleteAccount")}</span>
            <DeleteAccount locale={locale} />
          </div>
        </ListGroup>
      </div>

      <div className="flex flex-col gap-5 max-md:hidden">
        <SectionCard icon={LockIcon} title={tr("emailAndPassword")}>
          <SettingRow label={tr("email")}>
            <span className="tabular-nums">{email}</span>
          </SettingRow>
          <SettingRow label={tr("changePassword")} hint={tr("passwordHint")} block>
            <PasswordForm locale={locale} id="password-form" />
          </SettingRow>
        </SectionCard>
        <SectionCard icon={CircleHelpIcon} title={tr("help")}>
          <SettingRow label={tr("userGuide")}>{view("/account/guide")}</SettingRow>
        </SectionCard>
        <SectionCard icon={LockIcon} title={tr("yourRights")}>
          <SettingRow label={tr("termsLink")}>{view("/terms")}</SettingRow>
          <SettingRow label={tr("privacyLink")}>{view("/privacy")}</SettingRow>
          <SettingRow label={tr("deleteAccount")}><DeleteAccount locale={locale} /></SettingRow>
        </SectionCard>
      </div>
    </div>
  );
}
