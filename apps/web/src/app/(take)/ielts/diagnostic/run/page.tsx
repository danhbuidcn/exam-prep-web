import { getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { PlacementRunner } from "./runner";

export const dynamic = "force-dynamic";

/** F2: the adaptive Reading + Listening check. Answers stay in the browser until the end (reload = start over). */
export default async function PlacementRunPage() {
  const profile = await getProfile();
  return <PlacementRunner locale={toLocale(profile.locale)} />;
}
