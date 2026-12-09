import { Suspense } from "react";
import type { ShadowLesson } from "@exam-prep/core";
import { ShadowingLibrary } from "@/components/shadowing/library";
import { callApi, getProfile } from "@/lib/api";
import { toLocale } from "@/shared/i18n";

export default async function ShadowingPage() {
  const [{ items }, profile] = await Promise.all([callApi<{ items: ShadowLesson[] }>("GET", "/ielts/shadowing"), getProfile()]);
  return (
    <Suspense>
      <ShadowingLibrary items={items} locale={toLocale(profile.locale)} />
    </Suspense>
  );
}
