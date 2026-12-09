import Link from "next/link";
import { StateCard, stateBtn } from "@/components/ui/state-card";
import { t, type Locale } from "@exam-prep/i18n";

export function NotFoundView({ locale, href }: { locale: Locale; href: string }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col justify-center px-6">
      <StateCard
        tone="warn"
        title={t(locale, "notFoundTitle")}
        body={t(locale, "notFoundBody")}
        action={
          <Link href={href} className={stateBtn.primary}>
            {t(locale, "notFoundHome")}
          </Link>
        }
      />
    </div>
  );
}
