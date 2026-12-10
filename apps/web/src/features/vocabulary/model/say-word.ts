import { storedRate } from "@/shared/ui";

export function say(text: string, lang: "en-GB" | "en-US", rate = storedRate()) {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang;
    utterance.rate = rate;
    const voice = synth.getVoices().find((v) => v.lang === lang);
    if (voice) utterance.voice = voice;
    synth.speak(utterance);
  } catch {}
}
