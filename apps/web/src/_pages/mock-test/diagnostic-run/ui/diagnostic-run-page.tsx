import { getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { PlacementRunner } from "./diagnostic-runner";

export async function DiagnosticRunPage() {
  const profile = await getProfile();
  return <PlacementRunner locale={toLocale(profile.locale)} />;
}
