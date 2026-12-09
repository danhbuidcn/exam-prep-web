import { settle } from "@/entities/study-plan";
import { getNotifications, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { NotificationsScreen } from "./notifications-screen";

export async function NotificationsPage() {
  const [profile, view] = await Promise.all([getProfile(), settle(getNotifications())]);
  return <NotificationsScreen items={view?.items ?? null} locale={toLocale(profile.locale)} />;
}
