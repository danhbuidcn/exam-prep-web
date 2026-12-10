import type { Locale } from "@exam-prep/i18n";

export function speakText(text: string, locale: Locale) {
  try {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = locale === "vi" ? "vi-VN" : "en-US";
    window.speechSynthesis.speak(u);
  } catch {}
}
