import { callApi, getNotifications, getProfile } from "@/lib/api";
import type { TodayView } from "@exam-prep/core";
import { settle } from "@/components/plan/shared";
import { MeHub } from "@/components/shell/me-hub";
import { requireUser } from "@/lib/db/session";
import { toLocale } from "@/shared/i18n";

export const dynamic = "force-dynamic";

export default async function MePage() {
  const [user, profile, notes, today] = await Promise.all([requireUser(), getProfile(), settle(getNotifications()), settle(callApi<TodayView>("GET", "/ielts/road/today"))]);
  return <MeHub name={profile.display_name} email={user.email} locale={toLocale(profile.locale)} notifications={notes?.items ?? []} band={today?.band ?? null} />;
}
