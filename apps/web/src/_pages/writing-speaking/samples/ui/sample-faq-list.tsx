"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import type { Faq } from "@exam-prep/core/src/modules/sample/domain/types";

export function FaqList({ faq }: { faq: Faq[] }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <div className="divide-y">
      {faq.map((f, i) => {
        const Icon = open === i ? ChevronUp : ChevronDown;
        return (
          <div key={f.q} className="py-1">
            <button
              type="button"
              aria-expanded={open === i}
              onClick={() => setOpen(open === i ? null : i)}
              className="flex min-h-11 w-full items-center gap-2 text-left"
            >
              <b className="flex-1 text-sm">{f.q}</b>
              <Icon className="size-4 shrink-0" aria-hidden />
            </button>
            {open === i && <p className="pb-2 text-sm text-muted-foreground">{f.a}</p>}
          </div>
        );
      })}
    </div>
  );
}
