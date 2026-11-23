import { notFound } from "next/navigation";
import type { ShortWritingView } from "@exam-prep/core";
import { shortUnitFor } from "@exam-prep/core/src/ws/short-text";
import { ShortWritingScreen } from "@/components/ws/short-writing-screen";
import { roadNodeOf } from "@/components/road/road-node";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/lib/i18n";

type Query = { mode?: string; unit?: string; id?: string; from?: string; node?: string };

/** F9: `/ielts/writing/short?mode=sentence|paragraph&unit=N` opens (or resumes) the draft; `&id=` shows a submitted one. */
export default async function ShortWritingPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const mode = query.mode === "paragraph" ? "paragraph" : "sentence";
  const unit = shortUnitFor(Number(query.unit) || null, mode);
  if (query.id && !/^[0-9a-f-]{36}$/i.test(query.id)) notFound();
  const [data, profile] = await Promise.all([
    query.id ? callApi<ShortWritingView>("GET", `/ielts/writing/short/${query.id}`) : callApi<ShortWritingView>("POST", "/ielts/writing/short", { unit }),
    getProfile(),
  ]);
  return <ShortWritingScreen key={data.id} initial={data} locale={toLocale(profile.locale)} roadNode={roadNodeOf(query)} />;
}
