import { Suspense } from "react";
import type { ShadowLesson } from "@exam-prep/core";
import { ShadowingLibrary } from "./shadowing-library";
import { callApi, getProfile } from "@/shared/server";
import { toLocale } from "@exam-prep/i18n";

export async function ShadowingPage() {
  const [{ items }, profile] = await Promise.all([callApi<{ items: ShadowLesson[] }>("GET", "/ielts/shadowing"), getProfile()]);
  return (
    <Suspense>
      <ShadowingLibrary items={items} locale={toLocale(profile.locale)} />
    </Suspense>
  );
}
