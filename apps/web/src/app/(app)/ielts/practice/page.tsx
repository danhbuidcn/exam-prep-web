import Link from "next/link";
import { NavIcon } from "@/components/shell/nav-icon";
import { card } from "@/components/plan/shared";
import { getProfile } from "@/lib/api";
import { t, toLocale } from "@/lib/i18n";
import { practiceFor } from "@/lib/nav";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

/** "Luyện tập" (Q35b): extra practice outside today's step. One tile per page; the old pages keep their own tab strips. */
export default async function PracticePage() {
  const locale = toLocale((await getProfile()).locale);
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-semibold">{t(locale, "practice.title")}</h1>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {practiceFor("ielts").map((item) => (
          <li key={item.key}>
            <Link href={item.href} className={cn(card, "flex min-h-24 flex-col items-start gap-3 p-4 hover:bg-muted")}>
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/12 text-primary-text">
                <NavIcon name={item.icon} className="size-5" />
              </span>
              <b className="text-sm font-semibold">{t(locale, item.labelKey)}</b>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
