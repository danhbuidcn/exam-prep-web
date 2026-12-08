import { getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { PlacementRunner } from "./runner";

export const dynamic = "force-dynamic";

export default async function PlacementRunPage() {
  const profile = await getProfile();
  return <PlacementRunner locale={toLocale(profile.locale)} />;
}
