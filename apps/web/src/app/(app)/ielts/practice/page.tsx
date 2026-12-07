import Link from "next/link";
import { NavIcon } from "@/components/shell/nav-icon";
import { SKILL_TONE, card } from "@/components/plan/shared";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { practiceFor } from "@/lib/nav";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type Group = "l" | "s" | "w" | "r";
const GROUPS: Group[] = ["l", "s", "w", "r"];
/** Which skill group (and colour) a practice page sits in; pages not listed go to Reading · Writing. */
const GROUP_OF: Record<string, Group> = {
  dictation: "l", shadowing: "l", pronunciation: "l",
  impromptu: "s",
  "mock-tests": "r", "error-log": "r", lessons: "r",
};

/** "Luyện tập" (Q35b, Q39e look): extra practice outside today's step, grouped by skill; one coloured tile per page, grid fills the width. */
export default async function PracticePage() {
  const locale = toLocale((await getProfile()).locale);
  const items = practiceFor("ielts");
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">{t(locale, "practice.title")}</h1>
      <div className="grid gap-x-8 gap-y-6 [grid-template-columns:repeat(auto-fit,minmax(min(100%,380px),1fr))]">
        {GROUPS.map((g) => {
          const group = items.filter((item) => (GROUP_OF[item.key] ?? "w") === g);
          if (!group.length) return null;
          const tone = SKILL_TONE[g];
          return (
            <section key={g} className="flex flex-col gap-2.5 self-start">
              <h2 className={cn("text-[13px] font-bold uppercase leading-4 tracking-wider", tone.text)}>{t(locale, `practice.group.${g}`)}</h2>
              <ul className="grid gap-3 [grid-template-columns:repeat(auto-fill,minmax(150px,1fr))]">
                {group.map((item) => (
                  <li key={item.key}>
                    <Link href={item.href} className={cn(card, "flex min-h-26 flex-col items-start gap-3 p-4 transition-[transform,box-shadow] duration-150 ease-(--ease-pop) hover:-translate-y-0.5 hover:shadow-(--elev-lift) motion-reduce:transition-none motion-reduce:hover:translate-y-0")}>
                      <span className={cn("flex size-11 items-center justify-center rounded-[14px]", tone.bg, tone.text)}>
                        <NavIcon name={item.icon} className="size-[22px]" />
                      </span>
                      <b className="text-sm font-semibold">{t(locale, item.labelKey)}</b>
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
