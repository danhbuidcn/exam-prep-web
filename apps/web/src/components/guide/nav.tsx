"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CircleHelpIcon, HouseIcon } from "lucide-react";
import { guideSections } from "@/lib/guide-content";
import { t, type Locale } from "@/lib/i18n";
import { GUIDE_ICONS } from "./parts";

/** Contents of the guide: fixed on the left from lg, a folding list on top below that. */
export function GuideNav({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const entries = [
    { href: "/guide", label: t(locale, "guideHome"), Icon: HouseIcon },
    ...guideSections(locale).map((section) => ({ href: `/guide/${section.id}`, label: section.title, Icon: GUIDE_ICONS[section.id] })),
    { href: "/guide/faq", label: t(locale, "guideFaqTitle"), Icon: CircleHelpIcon },
  ];
  const list = (
    <ul className="flex flex-col gap-0.5">
      {entries.map(({ href, label, Icon }) => (
        <li key={href}>
          <Link
            href={href}
            aria-current={pathname === href ? "page" : undefined}
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-foreground/75 hover:bg-muted hover:text-foreground aria-[current=page]:bg-primary/10 aria-[current=page]:font-medium aria-[current=page]:text-primary-text"
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      <nav aria-label={t(locale, "guideToc")} className="sticky top-20 hidden max-h-[calc(100vh-6rem)] self-start overflow-y-auto lg:block">{list}</nav>
      <details key={pathname} className="rounded-2xl border bg-card lg:hidden">
        <summary className="cursor-pointer list-none px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">{t(locale, "guideToc")}</summary>
        <nav aria-label={t(locale, "guideToc")} className="border-t p-2">{list}</nav>
      </details>
    </>
  );
}
