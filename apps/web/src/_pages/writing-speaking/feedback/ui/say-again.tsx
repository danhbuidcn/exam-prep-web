"use client";

import { useState } from "react";
import { Mic, Square } from "lucide-react";
import { toast } from "sonner";
import { writingSpeakingUpload } from "@/shared/api";
import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { useRecorder } from "@/shared/lib";
import { outlineBtn } from "@/features/writing-speaking";

export function SayAgain({ onText, locale }: { onText: (text: string) => void; locale: Locale }) {
  const tr = (key: string) => t(locale, key);
  const { start, stop, recording, seconds } = useRecorder();
  const [busy, setBusy] = useState(false);
  const go = async () => {
    if (recording) return stop();
    const r = await start(45);
    if (!r || r.silent) return toast.error(tr("writingSpeaking.noSpeech"));
    setBusy(true);
    try {
      const form = new FormData();
      form.append("audio", new File([r.blob], "say.webm", { type: r.mimeType }));
      form.append("durationMs", String(Math.min(45_000, r.durationMs)));
      const res = await writingSpeakingUpload<{ status: string; text?: string }>("/ielts/speaking/transcribe", form);
      if (res.status === "done" && res.text) onText(res.text);
      else toast.error(tr("writingSpeaking.noSpeech"));
    } catch {
      toast.error(tr("writingSpeaking.noSpeech"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      className={cn(outlineBtn, recording && "border-destructive text-destructive")}
      disabled={busy}
      onClick={() => void go()}
    >
      {recording ? <Square className="size-4 fill-current" aria-hidden /> : <Mic className="size-4" aria-hidden />}
      {recording ? fill(tr("writingSpeaking.sayStop"), { t: `0:${String(seconds).padStart(2, "0")}` }) : tr("writingSpeaking.sayAgain")}
    </button>
  );
}
