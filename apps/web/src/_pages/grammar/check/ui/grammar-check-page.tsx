import Link from "next/link";
import { BackLink, PageHead, btnPrimary, card } from "@/components/grammar/shared";
import { getLocale } from "@/components/grammar/server";
import { t } from "@exam-prep/i18n";
import { cn } from "@/lib/utils";

export async function GrammarCheckPage() {
  const locale = await getLocale();
  const tr = (key: string) => t(locale, key);
  return (
    <div className="space-y-3">
      <PageHead title={tr("grammar.checkTitle")} />
      <BackLink href="/ielts/grammar" label={tr("grammar.title")} />
      <section className={cn(card, "space-y-3 p-4 sm:p-5")}>
        <p>{tr("grammar.checkIntro")}</p>
        <ul className="list-disc space-y-1 pl-5 text-muted-foreground">
          {["grammar.checkRule1", "grammar.checkRule2", "grammar.checkRule3", "grammar.checkRule4"].map((k) => (
            <li key={k}>{tr(k)}</li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-2 pt-1 max-sm:[&>*]:flex-1">
          <Link href="/ielts/grammar/check/run" className={btnPrimary}>
            {tr("grammar.start")}
          </Link>
        </div>
      </section>
    </div>
  );
}
