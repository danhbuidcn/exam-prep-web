"use client";

import { Suspense, use } from "react";
import { loadLocale, type Locale } from "@exam-prep/i18n";

function Gate({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const loading = loadLocale(locale);
  if (loading) use(loading);
  return children;
}

export function LocaleGate({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  if (locale === "vi") return children;
  return (
    <Suspense fallback={null}>
      <Gate locale={locale}>{children}</Gate>
    </Suspense>
  );
}
