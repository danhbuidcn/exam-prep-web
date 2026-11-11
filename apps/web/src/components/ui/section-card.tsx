import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/** Card with an icon chip and a title (mockup `.card` + `.chead`). Used by Settings, Account and other form pages. */
export function SectionCard({ icon: Icon, title, children, className }: { icon: LucideIcon; title: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-[20px] border bg-card shadow-[0_4px_12px_rgba(47,45,51,.06)]", className)}>
      <div className="flex items-start gap-3 px-4 pb-3 pt-4 md:px-6 md:pb-4 md:pt-5">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-primary/10 text-primary-text">
          <Icon className="size-5" aria-hidden />
        </span>
        <h2 className="-mt-0.5 text-lg font-semibold leading-7">{title}</h2>
      </div>
      <div className="px-4 pb-1 md:px-6">{children}</div>
    </section>
  );
}

/** One line in a SectionCard: label (+ hint) left, control right; `block` puts the control under the label (mockup `.row`). */
export function SettingRow({
  label,
  hint,
  error,
  block,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  block?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("border-t py-4", !block && "flex flex-wrap items-center justify-between gap-x-6 gap-y-2")}>
      <div className="min-w-0 flex-[1_1_150px] md:flex-[1_1_200px]">
        <span className="block font-medium">{label}</span>
        {hint && <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>}
      </div>
      {block ? children : (
        <div className="flex max-w-full flex-none flex-col items-end gap-1.5">
          {children}
          {error && <span role="alert" className="text-xs text-destructive">{error}</span>}
        </div>
      )}
    </div>
  );
}

/** Page title as in the mockup; on screens below 1024px the sub-head shows the name, so the h1 stays for screen readers only. */
export function PageTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="text-2xl font-semibold max-lg:sr-only">{children}</h1>;
}
