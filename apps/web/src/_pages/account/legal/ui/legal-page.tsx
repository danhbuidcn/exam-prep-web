import Link from "next/link";
import { LEGAL, LEGAL_UPDATED, type LegalKind } from "@exam-prep/shared";

export function LegalPage({ kind }: { kind: LegalKind }) {
  const doc = LEGAL[kind];
  const other: LegalKind = kind === "terms" ? "privacy" : "terms";
  return (
    <main className="mx-auto max-w-3xl space-y-6 p-6 sm:p-10">
      <header className="space-y-1">
        <h1 className="text-3xl font-semibold">{doc.title}</h1>
        <p className="text-sm text-muted-foreground">Cập nhật: {LEGAL_UPDATED}</p>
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
          {LEGAL[other].title}
        </Link>
        <Link href="/" className="inline-flex min-h-11 items-center font-medium text-primary-text hover:underline">
          Quay lại
        </Link>
      </nav>
    </main>
  );
}
