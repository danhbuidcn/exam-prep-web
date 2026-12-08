import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { NavIcon } from "@/components/shell/nav-icon";
import { SKILL_TONE, card } from "@/components/plan/shared";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { practiceFor } from "@/lib/nav";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** Three panels side by side; `tone` picks the skill colour. Pages not listed go to Reading · Writing. */
const GROUPS = [
  { key: "ls", tone: "l" },
  { key: "w", tone: "w" },
  { key: "r", tone: "r" },
] as const;
const GROUP_OF: Record<string, (typeof GROUPS)[number]["key"]> = {
  dictation: "ls", shadowing: "ls", pronunciation: "ls", impromptu: "ls",
  "mock-tests": "r", "error-log": "r", lessons: "r",
};

/** "Luyện tập": extra practice outside today's step. One panel per skill group, one row per page with a short description. */
export default async function PracticePage() {
  const locale = toLocale((await getProfile()).locale);
  const items = practiceFor("ielts");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t(locale, "practice.title")}</h1>
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        {GROUPS.map((g) => {
          const group = items.filter((item) => (GROUP_OF[item.key] ?? "w") === g.key);
          if (!group.length) return null;
          const tone = SKILL_TONE[g.tone];
          return (
            <section key={g.key} className={cn(card, "flex flex-col gap-1 p-3")}>
              <h2 className={cn("px-3 pb-1 pt-2 text-[13px] font-bold uppercase leading-4 tracking-wider", tone.text)}>
                {t(locale, `practice.group.${g.key}`)}
              </h2>
              <ul className="flex flex-col">
                {group.map((item) => (
                  <li key={item.key}>
                    <Link
                      href={item.href}
                      className="group flex min-h-16 items-center gap-3 rounded-xl px-3 py-2.5 transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-[14px]", tone.bg, tone.text)}>
                        <NavIcon name={item.icon} className="size-[22px]" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <b className="text-sm font-semibold">{t(locale, item.labelKey)}</b>
                        <span className="line-clamp-2 text-xs text-muted-foreground">{t(locale, `practice.desc.${item.key}`)}</span>
                      </span>
                      <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </div>
  );
}
