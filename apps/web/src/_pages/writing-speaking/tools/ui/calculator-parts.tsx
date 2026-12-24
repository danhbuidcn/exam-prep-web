import { RotateCcw } from "lucide-react";
import { cn } from "@/shared/lib";

export function parseBand(text: string): number | null {
  const n = Number(text.replace(",", "."));
  return text.trim() !== "" && n >= 1 && n <= 9 && Number.isInteger(n * 2) ? n : null;
}
export const parseRaw = (text: string) => (/^\d{1,2}$/.test(text.trim()) && Number(text) <= 40 ? Number(text) : null);
export const fmt = (n: number) => n.toFixed(1);

const field =
  "h-12 w-full rounded-2xl border border-input bg-card px-4 text-base outline-none focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/40";

export function Card({
  title,
  onReset,
  resetLabel,
  children,
}: {
  title: string;
  onReset: () => void;
  resetLabel: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4 rounded-3xl border bg-card p-5">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">{title}</h3>
        <button
          type="button"
          onClick={onReset}
          className="flex h-9 max-md:h-11 items-center gap-1 rounded-full border px-3 text-sm font-medium"
        >
          <RotateCcw className="size-3.5" aria-hidden />
          {resetLabel}
        </button>
      </div>
      {children}
    </section>
  );
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
}) {
  return (
    <label className="block space-y-1 text-sm font-medium">
      {label}
      <input className={field} inputMode="decimal" value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export const Result = ({ children, error }: { children: React.ReactNode; error?: boolean }) => (
  <p aria-live="polite" className={cn("rounded-2xl bg-muted px-4 py-3 text-base", error ? "text-destructive" : "font-medium")}>
    {children}
  </p>
);
