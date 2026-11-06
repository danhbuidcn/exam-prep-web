import Link from "next/link";
import { LEGAL, LEGAL_UPDATED, type LegalKind } from "@/lib/legal";
import { t, type Locale } from "@/lib/i18n";

/** A public legal page: numbered sections, "• " lines grouped into bullet lists. */
export function LegalPage({ kind, locale, backHref, backLabel }: { kind: LegalKind; locale: Locale; backHref: string; backLabel: "backToSignUp" | "account" }) {
  const doc = LEGAL[kind];
  return (
    <main className="mx-auto max-w-2xl space-y-2 p-6 sm:p-10">
      <h1 className="text-2xl font-semibold">{doc.title}</h1>
      <p className="text-xs text-muted-foreground">{t(locale, "legalUpdated")}: {LEGAL_UPDATED} · {t(locale, "legalDraft")}</p>
      {doc.sections.map((section, i) => (
        <section key={section.title} className="space-y-1.5 pt-4">
          <h2 className="text-base font-semibold">{i + 1}. {section.title}</h2>
          {groupLines(section.lines).map((group, j) =>
            Array.isArray(group) ? (
              <ul key={j} className="list-disc space-y-1 pl-5 text-sm">{group.map((item) => <li key={item}>{item}</li>)}</ul>
            ) : (
              <p key={j} className="text-sm">{group}</p>
            ),
          )}
        </section>
      ))}
      <p className="pt-6"><Link href={backHref} className="text-sm font-medium text-primary hover:underline">{t(locale, backLabel)}</Link></p>
    </main>
  );
}

/** Consecutive "• " lines become one list; other lines stay paragraphs. */
export function groupLines(lines: string[]): (string | string[])[] {
  const out: (string | string[])[] = [];
  for (const line of lines) {
    if (!line.startsWith("• ")) out.push(line);
    else {
      const last = out[out.length - 1];
      if (Array.isArray(last)) last.push(line.slice(2));
      else out.push([line.slice(2)]);
    }
  }
  return out;
}
