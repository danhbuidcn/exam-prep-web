"use client";

import { Mic } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import { WsHeader, primaryBtn } from "./writing-speaking-header";

export function MicGate({
  mic,
  title,
  exit,
  locale,
  onAsk,
}: {
  mic: "prompt" | "denied" | "unsupported";
  title: string;
  exit: { label: string; href: string; wide: boolean };
  locale: Locale;
  onAsk: () => void;
}) {
  const tr = (key: string) => t(locale, key);
  return (
    <div className="min-h-screen">
      <WsHeader exit={exit} title={title} />
      <div className="mx-auto mt-10 max-w-md px-4">
        <div className="flex flex-col items-center gap-3 rounded-3xl border bg-card p-6 text-center">
          <span className="grid size-16 place-items-center rounded-full bg-primary/10 text-primary-text">
            <Mic className="size-8" aria-hidden />
          </span>
          {mic === "unsupported" ? (
            <p>{tr("writingSpeaking.noMic")}</p>
          ) : mic === "denied" ? (
            <>
              <h1 className="text-xl font-semibold">{tr("writingSpeaking.micDeniedTitle")}</h1>
              <p className="text-sm text-muted-foreground">{tr("writingSpeaking.micDeniedBody")}</p>
              <ol className="list-decimal space-y-1 pl-5 text-left text-sm">
                <li>{tr("writingSpeaking.micStep1")}</li>
                <li>{tr("writingSpeaking.micStep2")}</li>
                <li>{tr("writingSpeaking.micStep3")}</li>
              </ol>
              <button type="button" className={primaryBtn} onClick={onAsk}>
                {tr("writingSpeaking.retry")}
              </button>
            </>
          ) : (
            <>
              <h1 className="text-xl font-semibold">{tr("writingSpeaking.micAskTitle")}</h1>
              <p className="text-sm text-muted-foreground">{tr("writingSpeaking.micAskBody")}</p>
              <button type="button" className={primaryBtn} onClick={onAsk}>
                {tr("writingSpeaking.micAllow")}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
