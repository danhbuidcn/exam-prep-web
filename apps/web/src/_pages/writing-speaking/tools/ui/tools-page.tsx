import Link from "next/link";
import { BookOpen, ChevronRight, ClipboardPaste, Mic, PenLine, Sparkles, Volume2, Zap, type LucideIcon } from "lucide-react";
import { getProfile } from "@/shared/server";
import { t, toLocale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";
import { BandCalculators } from "./band-calculators";

type Tool = { href: string; icon: LucideIcon; title: string; body: string; tag: "grade" | "sample" | null };

const WRITING: Tool[] = [
  { href: "/ielts/mock-tests?skill=writing", icon: PenLine, title: "s6.tools.wGrade", body: "s6.tools.wGradeBody", tag: "grade" },
  { href: "/ielts/tools/writing", icon: ClipboardPaste, title: "s6.tools.pGrade", body: "s6.tools.pGradeBody", tag: "grade" },
  { href: "/ielts/tools/writing?tab=sample", icon: Sparkles, title: "s6.tools.pSample", body: "s6.tools.pSampleBody", tag: "sample" },
  { href: "/ielts/samples", icon: BookOpen, title: "s6.tools.wSamples", body: "s6.tools.wSamplesBody", tag: "sample" },
];
const SPEAKING: Tool[] = [
  { href: "/ielts/mock-tests?skill=speaking", icon: Mic, title: "s6.tools.sGrade", body: "s6.tools.sGradeBody", tag: "grade" },
  { href: "/ielts/impromptu", icon: Zap, title: "s6.tools.impromptu", body: "s6.tools.impromptuBody", tag: null },
  { href: "/ielts/samples?skill=s", icon: Volume2, title: "s6.tools.sSamples", body: "s6.tools.sSamplesBody", tag: "sample" },
];

export async function ToolsPage() {
  const locale = toLocale((await getProfile()).locale);
  const tr = (key: string) => t(locale, key);
  const group = (title: string, tools: Tool[]) => (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{tr(title)}</h2>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tools.map((tool) => (
          <Link
            key={tool.title}
            href={tool.href}
            className="flex min-h-20 items-center gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-primary/60"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary-text">
              <tool.icon className="size-5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <b className="block">{tr(tool.title)}</b>
              <small className="block text-sm text-muted-foreground">{tr(tool.body)}</small>
            </span>
            {tool.tag ? (
              <span
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold",
                  tool.tag === "grade" ? "bg-warning/15 text-warning" : "bg-skill-r/10 text-skill-r",
                )}
              >
                {tr(`s6.tools.${tool.tag}`)}
              </span>
            ) : (
              <ChevronRight className="size-4 shrink-0 text-muted-foreground" aria-hidden />
            )}
          </Link>
        ))}
      </div>
    </section>
  );
  return (
    <div className="space-y-6">
      <h1 className="sr-only">{tr("toolsTitle")}</h1>
      <h2 className="text-lg font-semibold">{tr("bandCalcTitle")}</h2>
      <BandCalculators locale={locale} />
      {group("s6.tools.writing", WRITING)}
      {group("s6.tools.speaking", SPEAKING)}
    </div>
  );
}
