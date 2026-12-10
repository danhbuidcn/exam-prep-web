"use client";

import { parseMarkdown, type Inline } from "@/shared/lib";

function InlineText({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) =>
        p.kind === "bold" ? (
          <strong key={i}>{p.text}</strong>
        ) : p.kind === "italic" ? (
          <em key={i}>{p.text}</em>
        ) : p.kind === "code" ? (
          <code key={i} className="rounded bg-muted px-1 py-0.5 text-[0.9em]">
            {p.text}
          </code>
        ) : (
          p.text
        ),
      )}
    </>
  );
}

export function Rich({ text }: { text: string }) {
  return (
    <div className="space-y-2">
      {parseMarkdown(text).map((b, i) =>
        b.kind === "ul" ? (
          <ul key={i} className="list-disc space-y-1 pl-5">
            {b.items.map((it, k) => (
              <li key={k}>
                <InlineText parts={it} />
              </li>
            ))}
          </ul>
        ) : b.kind === "ol" ? (
          <ol key={i} className="list-decimal space-y-1 pl-5">
            {b.items.map((it, k) => (
              <li key={k}>
                <InlineText parts={it} />
              </li>
            ))}
          </ol>
        ) : b.kind === "quote" ? (
          <blockquote key={i} className="whitespace-pre-line border-l-4 border-primary/40 pl-3 text-muted-foreground">
            <InlineText parts={b.inline} />
          </blockquote>
        ) : b.kind === "heading" ? (
          <p key={i} className="font-bold">
            <InlineText parts={b.inline} />
          </p>
        ) : (
          <p key={i} className="whitespace-pre-line">
            <InlineText parts={b.inline} />
          </p>
        ),
      )}
    </div>
  );
}
