import { notFound } from "next/navigation";
import type { ShortWritingView } from "@exam-prep/core";
import { shortUnitFor } from "@exam-prep/core/src/modules/writing-speaking/domain/short-text";
import { ShortWritingScreen } from "./short-writing-screen";
import { roadNodeOf } from "@/entities/learning-road";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

type Query = { mode?: string; unit?: string; id?: string; from?: string; node?: string };

export async function ShortWritingPage({ searchParams }: { searchParams: Promise<Query> }) {
  const query = await searchParams;
  const mode = query.mode === "paragraph" ? "paragraph" : "sentence";
  const unit = shortUnitFor(Number(query.unit) || null, mode);
  if (query.id && !/^[0-9a-f-]{36}$/i.test(query.id)) notFound();
  const [data, profile] = await Promise.all([
    query.id
      ? callApi<ShortWritingView>("GET", `/ielts/writing/short/${query.id}`)
      : callApi<ShortWritingView>("POST", "/ielts/writing/short", { unit }),
    getProfile(),
  ]);
  return <ShortWritingScreen key={data.id} initial={data} locale={toLocale(profile.locale)} roadNode={roadNodeOf(query)} />;
}
