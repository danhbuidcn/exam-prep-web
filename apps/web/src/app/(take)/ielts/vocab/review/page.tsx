import { redirect, unstable_rethrow } from "next/navigation";
import { roadNodeOf, withRoadNode } from "@/components/road/road-node";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";
import { LoadError } from "@/components/vocab/parts";
import type { SessionStep, SrsSettings } from "@/components/vocab/types";
import { Session } from "./session";

type Search = { kind?: string; ids?: string; from?: string; node?: string };

/** F3 study / review session: the server builds the steps once, the browser runs the queue. */
export default async function VocabReviewPage({ searchParams }: { searchParams: Promise<Search> }) {
  const query = await searchParams;
  const locale = toLocale((await getProfile()).locale);
  const kind = query.kind === "new" ? "new" : "review";
  const ids = (query.ids ?? "").split(",").filter((id) => /^[0-9a-f-]{36}$/i.test(id)).slice(0, 50);
  const roadNode = roadNodeOf(query);
  let nextGroup: string | null = null;
  try {
    // F9: "learn new" = the next word group (saved words picked by ids still use the old session).
    if (kind === "new" && !ids.length) nextGroup = (await callApi<{ slug: string | null }>("GET", "/ielts/vocab/next-group")).slug;
  } catch (error) {
    unstable_rethrow(error);
  }
  if (nextGroup) redirect(withRoadNode(`/ielts/vocab/group/${nextGroup}`, roadNode));
  try {
    const session = await callApi<{ sessionId: string; settings: SrsSettings; steps: SessionStep[] }>("POST", "/ielts/vocab/sessions", {
      kind,
      ...(ids.length ? { userWordIds: ids } : {}),
    });
    return <Session key={session.sessionId} session={session} locale={locale} roadNode={roadNode} />;
  } catch (error) {
    unstable_rethrow(error);
    return (
      <div className="mx-auto max-w-2xl p-4 pt-16">
        <LoadError locale={locale} href={withRoadNode(`/ielts/vocab/review?kind=${kind}${ids.length ? `&ids=${ids.join(",")}` : ""}`, roadNode)} />
      </div>
    );
  }
}
