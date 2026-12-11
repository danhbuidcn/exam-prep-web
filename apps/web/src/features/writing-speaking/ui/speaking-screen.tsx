"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button, ConfirmDialog, DialogActions, EditDialog } from "@/shared/ui";
import { t, type Locale } from "@exam-prep/i18n";
import type { SpeakingTaking } from "../model/writing-speaking-types";
import { useSpeakingSession } from "../model/use-speaking-session";
import { MicGate } from "./mic-gate";
import { SpeakingHeader } from "./speaking-header";
import { SpeakingPrompt } from "./speaking-prompt";
import { SpeakingRecorder } from "./speaking-recorder";

export type ImpromptuOptions = { prepSeconds: number; showHints: boolean; settingsSlot?: React.ReactNode };

const HINT_KEY: Record<number, string> = { 1: "writingSpeaking.hint1", 2: "writingSpeaking.hint2", 3: "writingSpeaking.hint3" };

export function SpeakingScreen({
  data,
  locale,
  exitHref,
  impromptu,
  roadNode = null,
}: {
  data: SpeakingTaking;
  locale: Locale;
  exitHref: string;
  impromptu?: ImpromptuOptions;
  roadNode?: string | null;
}) {
  const tr = (key: string) => t(locale, key);
  const router = useRouter();
  const session = useSpeakingSession({
    data,
    locale,
    prepSeconds: impromptu ? impromptu.prepSeconds : 60,
    impromptu: Boolean(impromptu),
    roadNode,
  });
  const [leaving, setLeaving] = useState(false);
  const { q, phase, setPhase, recorder, record, skip } = session;
  const title = impromptu ? tr("writingSpeaking.impTitle") : tr("writingSpeaking.speak");
  const exitLabel = roadNode ? tr("road.exit") : tr("writingSpeaking.list");

  if (recorder.mic === "prompt" || recorder.mic === "denied" || recorder.mic === "unsupported") {
    return (
      <MicGate
        mic={recorder.mic}
        title={title}
        exit={{ label: exitLabel, href: exitHref, wide: Boolean(roadNode) }}
        locale={locale}
        onAsk={() => void recorder.ensureStream()}
      />
    );
  }

  const hintLine = tr(HINT_KEY[q.part] ?? HINT_KEY[3]);

  return (
    <div className="flex min-h-screen flex-col">
      <SpeakingHeader
        session={session}
        parts={data.attempt.parts}
        title={title}
        exitLabel={exitLabel}
        wide={Boolean(roadNode)}
        onExit={() => setLeaving(true)}
        impromptu={Boolean(impromptu)}
        settingsSlot={impromptu?.settingsSlot}
        locale={locale}
      />
      <div className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-4 sm:p-6 lg:grid-cols-2 lg:gap-8">
        <SpeakingPrompt
          session={session}
          data={data}
          impromptu={Boolean(impromptu)}
          showHints={Boolean(impromptu?.showHints)}
          hintLine={hintLine}
          locale={locale}
        />
        <SpeakingRecorder session={session} hintLine={hintLine} locale={locale} />
      </div>

      <EditDialog
        open={phase === "silent"}
        onOpenChange={(o) => !o && setPhase("ready")}
        title={tr("writingSpeaking.silentTitle")}
        closeLabel={tr("writingSpeaking.close")}
      >
        <p className="font-semibold">{tr("writingSpeaking.silentBody")}</p>
        <p className="mt-1 text-sm text-muted-foreground">{tr("writingSpeaking.silentHint")}</p>
        <DialogActions>
          <Button
            type="button"
            variant="card"
            size="form"
            onClick={() => {
              setPhase("ready");
              void skip();
            }}
          >
            {tr("writingSpeaking.skipQ")}
          </Button>
          <Button type="button" size="form" className="font-bold" onClick={() => void record()}>
            {tr("writingSpeaking.recordAgain")}
          </Button>
        </DialogActions>
      </EditDialog>
      <ConfirmDialog
        open={leaving}
        onOpenChange={(o) => !o && setLeaving(false)}
        title={tr("writingSpeaking.leaveTitle")}
        heading={tr("writingSpeaking.leaveBody")}
        closeLabel={tr("writingSpeaking.close")}
        cancelLabel={tr("writingSpeaking.stay")}
        confirmLabel={tr("writingSpeaking.leave")}
        onConfirm={() => {
          recorder.stop();
          window.speechSynthesis?.cancel();
          router.push(exitHref);
        }}
      />
    </div>
  );
}
