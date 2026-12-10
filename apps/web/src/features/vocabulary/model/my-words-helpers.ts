import { fill } from "@/shared/lib";
import { t, type Locale } from "@exam-prep/i18n";
import type { MyWord } from "./vocab-types";

const DAY = 86_400_000;

export function nextText(w: MyWord, locale: Locale) {
  if (w.missingMeaning) return t(locale, "vocab.next.cannot");
  if (!w.nextDue) return t(locale, "vocab.next.new");
  const days = Math.round((new Date(w.nextDue).getTime() - Date.now()) / DAY);
  return days <= 0 ? t(locale, "vocab.next.today") : fill(t(locale, "vocab.next.days"), { n: days });
}

export const matchesSource = (source: string | undefined, s: string) => !source || s === source || (source === "manual" && s === "import");
