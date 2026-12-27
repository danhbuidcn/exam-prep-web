"use client";

import { Volume2 } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import { appSay, cn } from "@/shared/lib";
import { storedRate } from "./take-audio";

/** Read a text aloud with the app shell's voice, else the browser's. False when neither exists. */
export function say(text: string, lang: "en-GB" | "en-US", rate = storedRate()): boolean {
  try {
    if (appSay(text, lang, rate)) return true;
    const synth = window.speechSynthesis;
    if (!synth) return false;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    const voice = synth.getVoices().find((v) => v.lang === lang);
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function SayButton({ text, locale, className }: { text: string; locale: Locale; className?: string }) {
  return (
    <button
      type="button"
      onClick={() => say(text, "en-GB")}
      aria-label={t(locale, "irregularVerbs.listen")}
      className={cn("flex size-10 shrink-0 items-center justify-center rounded-full text-primary-text hover:bg-muted", className)}
    >
      <Volume2 className="size-5" aria-hidden />
    </button>
  );
}
