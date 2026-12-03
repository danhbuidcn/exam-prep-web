import { ChevronDownIcon } from "lucide-react";
import type { FaqItem } from "@/lib/guide-faq";
import { Highlight } from "./parts";

/** Folding list of questions (native details/summary: no script, works with the keyboard). */
export function FaqItems({ items, query = "", open = false }: { items: FaqItem[]; query?: string; open?: boolean }) {
  return (
    <div className="flex flex-col gap-2">
      {items.map((item) => (
        <details key={item.q} open={open || undefined} className="group rounded-xl border bg-card">
          <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
            <span className="flex-1"><Highlight text={item.q} query={query} /></span>
            <ChevronDownIcon className="size-4 shrink-0 transition-transform group-open:rotate-180" aria-hidden />
          </summary>
          <p className="border-t px-4 py-3 text-[15px] leading-relaxed"><Highlight text={item.a} query={query} /></p>
        </details>
      ))}
    </div>
  );
}
