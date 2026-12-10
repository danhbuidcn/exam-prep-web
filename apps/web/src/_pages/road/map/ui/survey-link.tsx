import Link from "next/link";
import { t, type Locale } from "@exam-prep/i18n";

export function SurveyLink({ locale, className }: { locale: Locale; className: string }) {
  return (
    <Link href="/ielts/diagnostic" className={className}>
      {t(locale, "band.doSurvey")}
    </Link>
  );
}
