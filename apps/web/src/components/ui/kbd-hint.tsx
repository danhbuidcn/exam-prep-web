/** " · Enter"-style keyboard hint on a button label; hidden on touch screens, which have no keyboard. */
export function KbdHint({ keys }: { keys: string }) {
  return <span className="pointer-coarse:hidden"> · {keys}</span>;
}
