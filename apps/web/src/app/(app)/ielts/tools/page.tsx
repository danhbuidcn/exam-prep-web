import { Hammer } from "lucide-react";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { BandCalculators } from "./band-calculators";

export default async function ToolsPage() {
  const locale = toLocale((await getProfile()).locale);
  const tr = (key: string) => t(locale, key);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{tr("toolsTitle")}</h1>
      <h2 className="text-lg font-semibold">{tr("bandCalcTitle")}</h2>
      <BandCalculators locale={locale} />
      <div className="flex flex-col items-center gap-2 rounded-3xl border bg-card py-16 text-center">
        <Hammer className="size-8 text-muted-foreground" aria-hidden />
        <p className="text-lg font-semibold text-primary-text">{tr("toolsMoreTitle")}</p>
        <p className="text-sm text-muted-foreground">{tr("toolsMoreBody")}</p>
      </div>
    </div>
  );
}
