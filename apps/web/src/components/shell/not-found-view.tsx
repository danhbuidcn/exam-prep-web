import Link from "next/link";
import { SearchX } from "lucide-react";
import { t, type Locale } from "@/lib/i18n";

/** Vietnamese-first 404 body with one way back; used by the root and in-app not-found pages. */
export function NotFoundView({ locale, href }: { locale: Locale; href: string }) {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center gap-4 px-6 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-secondary text-muted-foreground">
        <SearchX className="size-7" aria-hidden />
      </span>
      <h1 className="text-xl font-bold">{t(locale, "notFoundTitle")}</h1>
      <p className="text-muted-foreground">{t(locale, "notFoundBody")}</p>
      <Link href={href} className="inline-flex h-11 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary/85">
        {t(locale, "notFoundHome")}
      </Link>
    </div>
  );
}
