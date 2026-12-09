import { settle } from "@/components/plan/shared";
import { getNotifications, getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";
import { NotificationsScreen } from "./notifications-screen";

export const dynamic = "force-dynamic";

export default async function NotificationsPage() {
  const [profile, view] = await Promise.all([getProfile(), settle(getNotifications())]);
  return <NotificationsScreen items={view?.items ?? null} locale={toLocale(profile.locale)} />;
}
