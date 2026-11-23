import { Fragment } from "react";

/** Tutor text: `**bold**` and blank-line paragraphs; no HTML is ever injected. */
export function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, i) => (
        <p key={i} className={line === "" ? "h-2" : undefined}>
          {line.split(/\*\*(.+?)\*\*/g).map((part, j) => (j % 2 ? <b key={j}>{part}</b> : <Fragment key={j}>{part}</Fragment>))}
        </p>
      ))}
    </>
  );
}
