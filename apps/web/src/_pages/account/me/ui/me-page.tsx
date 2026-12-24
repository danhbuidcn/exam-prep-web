import { callApi, getNotifications, getProfile, getWebVersion } from "@/shared/server";
import type { TodayView } from "@exam-prep/core";
import { settle } from "@/entities/study-plan";
import { MeHub } from "./me-hub";
import { requireUser } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function MePage() {
  const [user, profile, notes, today, webVersion] = await Promise.all([
    requireUser(),
    getProfile(),
    settle(getNotifications()),
    settle(callApi<TodayView>("GET", "/ielts/road/today")),
    getWebVersion(),
  ]);
  return (
    <MeHub
      name={profile.display_name}
      email={user.email}
      locale={toLocale(profile.locale)}
      notifications={notes?.items ?? []}
      band={today?.band ?? null}
      webVersion={webVersion}
    />
  );
}
