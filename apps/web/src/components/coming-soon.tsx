import { Hammer } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

export function ComingSoon({ title, locale = "vi" }: { title: string; locale?: Locale }) {
  return (
    <div className="flex flex-col items-center gap-3 py-24 text-center">
      <Hammer className="size-10 text-primary-text/60" aria-hidden />
      <h1 className="text-2xl font-semibold">{title}</h1>
      <p className="text-lg font-medium text-primary-text">{t(locale, "comingSoon")}</p>
      <p className="text-sm text-muted-foreground">{t(locale, "comingSoonDesc")}</p>
    </div>
  );
}
