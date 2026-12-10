export function ParaphraseMap({ items, empty }: { items: { pairs: { question: string; passage: string }[] }[]; empty: string }) {
  const seen = new Set<string>();
  const pairs = items
    .flatMap((i) => i.pairs)
    .filter((p) => {
      const key = `${p.question}|${p.passage}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  if (!pairs.length) return <p className="text-muted-foreground">{empty}</p>;
  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {pairs.map((p) => (
        <li key={`${p.question}|${p.passage}`} className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4">
          <span className="font-medium">{p.question}</span>
          <span aria-hidden className="text-muted-foreground">
            ↔
          </span>
          <span className="font-medium text-primary-text">{p.passage}</span>
        </li>
      ))}
    </ul>
  );
}
