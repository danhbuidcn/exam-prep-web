"use client";

import { useEffect, useState } from "react";
import { t, type Locale } from "@exam-prep/i18n";

type AppFlag = { version?: string; build?: number };

/** "Version 0.7.1 (11)": the installed app inside the APK, the web release in a browser. */
export function AppVersion({ locale, webVersion }: { locale: Locale; webVersion: string }) {
  const [text, setText] = useState(webVersion);
  useEffect(() => {
    const app = (window as unknown as { __EXAM_APP__?: AppFlag }).__EXAM_APP__;
    if (app?.version) setText(app.build ? `${app.version} (${app.build})` : app.version);
  }, []);
  if (!text) return null;
  return (
    <p data-testid="app-version" className="text-center text-xs text-muted-foreground">
      {t(locale, "appVersion")} {text}
    </p>
  );
}
