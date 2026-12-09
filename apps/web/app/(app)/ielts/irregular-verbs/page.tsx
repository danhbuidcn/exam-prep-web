import { getProfile } from "@/lib/api";
import { requireUser } from "@/lib/db/session";
import { toLocale } from "@/shared/i18n";
import { VerbsPage } from "@/components/irregular-verbs/verbs-page";

export const dynamic = "force-dynamic";

export default async function IrregularVerbsPage() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  return <VerbsPage locale={toLocale(profile.locale)} userId={user.id} />;
}
