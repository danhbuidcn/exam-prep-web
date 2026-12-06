import { getNotifications, getProfile } from "@/lib/api";
import { settle } from "@/components/plan/shared";
import { MeHub } from "@/components/shell/me-hub";
import { requireUser } from "@/lib/db/session";
import { toLocale } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function MePage() {
  const [user, profile, notes] = await Promise.all([requireUser(), getProfile(), settle(getNotifications())]);
  return <MeHub name={profile.display_name} email={user.email} locale={toLocale(profile.locale)} notifications={notes?.items ?? []} />;
}
