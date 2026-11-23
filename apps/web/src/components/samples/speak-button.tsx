"use client";

import { Volume2 } from "lucide-react";

/** Reads English text aloud with the browser's speech engine. */
export function SpeakButton({ text, label }: { text: string; label: string }) {
  const speak = () => {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "en-GB";
      window.speechSynthesis.speak(u);
    } catch {
      // No speech engine: nothing to do.
    }
  };
  return (
    <button type="button" onClick={speak} aria-label={label} className="inline-flex size-9 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground max-md:size-11">
      <Volume2 className="size-4" aria-hidden />
    </button>
  );
}
