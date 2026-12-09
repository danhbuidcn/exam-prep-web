import { getProfile } from "@/shared/server";
import { requireUser } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";
import { VerbsPage } from "./irregular-verbs-screen";

export async function IrregularVerbsPage() {
  const [user, profile] = await Promise.all([requireUser(), getProfile()]);
  return <VerbsPage locale={toLocale(profile.locale)} userId={user.id} />;
}
