"use client";

import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

/** "⋯" menu of the library toolbar: study 10 words, or 10 random ones. Mounted by the first tap, so it starts open. */
export function LibraryMenu({ label, learn10, random10, disabled, onStudy }: { label: string; learn10: string; random10: string; disabled: boolean; onStudy: (random: boolean) => void }) {
  return (
    <DropdownMenu defaultOpen>
      <DropdownMenuTrigger render={<Button variant="card" className="size-11 rounded-2xl" aria-label={label} />}>
        <MoreHorizontal className="size-[18px]" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuItem className="min-h-11 px-3" disabled={disabled} onClick={() => onStudy(false)}>{learn10}</DropdownMenuItem>
        <DropdownMenuItem className="min-h-11 px-3" disabled={disabled} onClick={() => onStudy(true)}>{random10}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
