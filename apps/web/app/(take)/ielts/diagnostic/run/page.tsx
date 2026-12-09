import { getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";
import { PlacementRunner } from "@/app/(take)/ielts/diagnostic/run/runner";

export const dynamic = "force-dynamic";

export default async function PlacementRunPage() {
  const profile = await getProfile();
  return <PlacementRunner locale={toLocale(profile.locale)} />;
}
