import { getProfile } from "@/lib/api";
import { requireUser } from "@/lib/db/session";
import { toLocale } from "@exam-prep/i18n";
import { VerbsPage } from "@/components/irregular-verbs/verbs-page";

export async function IrregularVerbsPage() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  return <VerbsPage locale={toLocale(profile.locale)} userId={user.id} />;
}
