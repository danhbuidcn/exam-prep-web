import { unstable_rethrow } from "next/navigation";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { LoadError } from "@/components/vocab/parts";
import type { SessionStep, SrsSettings } from "@/components/vocab/types";
import { Session } from "./session";

type Search = { kind?: string; ids?: string };

/** F3 study / review session: the server builds the steps once, the browser runs the queue. */
export default async function VocabReviewPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const locale = toLocale((await getProfile()).locale);
  const kind = query.kind === "new" ? "new" : "review";
  const ids = (query.ids ?? "").split(",").filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 50);
  try {
    const session = await callApi<{ sessionId: string; settings: SrsSettings; steps: SessionStep[] }>("POST", "/ielts/vocab/sessions", {
      kind,
      ...(ids.length ? { userWordIds: ids } : {}),
    });
    return <Session key={session.sessionId} session={session} locale={locale} />;
  } catch (error) {
    unstable_rethrow(error);
    return (
      <div className="mx-auto max-w-2xl p-4 pt-16">
        <LoadError locale={locale} href={`/ielts/vocab/review?kind=${kind}${ids.length ? `&ids=${ids.join(",")}` : ""}`} />
      </div>
    );
  }
}
