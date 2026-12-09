export function KbdHint({ keys }: { keys: string }) {
  return <span className="pointer-coarse:hidden"> · {keys}</span>;
}
