import Link from "next/link";
import { LEGAL_UPDATED, legalContent, t, type LegalKind } from "@exam-prep/i18n";
import { fill } from "@/shared/lib";

export function LegalPage({ kind }: { kind: LegalKind }) {
  const documents = legalContent("vi");
  const doc = documents[kind];
  const other: LegalKind = kind === "terms" ? "privacy" : "terms";
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6 sm:p-10">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold">{doc.title}</h1>
        <p className="text-sm text-muted-foreground">{fill(t("vi", "legalUpdated"), { date: LEGAL_UPDATED })}</p>
      </header>
      {doc.sections.map((s, i) => (
        <section key={s.title} className="space-y-2">
          <h2 className="text-lg font-semibold">
            {i + 1}. {s.title}
          </h2>
          {s.lines.map((line) =>
            line.startsWith("• ") ? (
              <p key={line} className="pl-4 text-muted-foreground">
                {line}
              </p>
            ) : (
              <p key={line} className="text-muted-foreground">
                {line}
              </p>
            ),
          )}
        </section>
      ))}
      <nav className="flex gap-4 border-t pt-4 text-sm">
        <Link href={`/${other}`} className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
          {documents[other].title}
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
          {t("vi", "back")}
        </Link>
      </nav>
    </main>
  );
}
