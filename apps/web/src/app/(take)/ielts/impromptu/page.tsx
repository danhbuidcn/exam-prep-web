import { ImpromptuHome } from "@/components/ws/impromptu";
import { getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

/** F7: full screen, no side menu. `?set=1` opens the settings. */
export default async function ImpromptuPage({ searchParams }: { searchParams: Promise<{ set?: string }> }) {
  const { set } = await searchParams;
  const profile = await getProfile();
  return <ImpromptuHome locale={toLocale(profile.locale)} openSettings={set === "1"} />;
}
