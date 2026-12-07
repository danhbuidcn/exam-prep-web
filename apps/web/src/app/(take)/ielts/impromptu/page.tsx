import { ImpromptuHome } from "@/components/ws/impromptu";
import type { ImpromptuHistory } from "@/components/ws/types";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

/** F7: full screen, no side menu. `?set=1` opens the settings. */
export default async function ImpromptuPage({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  const { set } = await searchParams;
  const [profile, recent] = await Promise.all([
    getProfile(),
    callApi<{ items: ImpromptuHistory }>("GET", "/ielts/impromptu/history").then((r) => r.items.slice(0, 5), () => [] as ImpromptuHistory),
  ]);
  return <ImpromptuHome locale={toLocale(profile.locale)} openSettings={set === "1"} recent={recent} />;
}
