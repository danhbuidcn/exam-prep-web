import { settle } from "@/components/plan/shared";
import { getNotifications, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { NotificationsScreen } from "./notifications-screen";

export const dynamic = "force-dynamic";

/** F9: every notification, grouped by day, with the browser-reminder switch. */
export default async function NotificationsPage() {
  const [profile, view] = await Promise.all([getProfile(), settle(getNotifications())]);
  return <NotificationsScreen items={view?.items ?? null} locale={toLocale(profile.locale)} />;
}
