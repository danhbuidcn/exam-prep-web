import { ImpromptuHome } from "./impromptu";
import type { ImpromptuHistory } from "@/features/writing-speaking";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function ImpromptuPage({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  const { set } = await searchParams;
  const [profile, recent] = await Promise.all([
    getProfile(),
    callApi<{ items: ImpromptuHistory }>("GET", "/ielts/impromptu/history").then(
      (r) => r.items.slice(0, 5),
      () => [] as ImpromptuHistory,
    ),
  ]);
  return <ImpromptuHome locale={toLocale(profile.locale)} openSettings={set === "1"} recent={recent} />;
}
