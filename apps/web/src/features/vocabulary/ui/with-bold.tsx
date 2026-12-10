export function withBold(text: string, word: string) {
  const [before, after = ""] = text.split("{w}");
  return (
    <>
      {before}
      <b className="text-foreground">{word}</b>
      {after}
    </>
  );
}
