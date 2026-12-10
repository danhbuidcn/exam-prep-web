"use client";

import type { ReactNode } from "react";
import { Maximize2, Minimize2, Trash2, Volume2 } from "lucide-react";
import { Button } from "@/shared/ui";
import { cn } from "@/shared/lib";

export function TutorHeader({
  tr,
  goal,
  panel,
  wide,
  autoRead,
  canClear,
  panelActions,
  toggleWide,
  toggleAutoRead,
  onClear,
}: {
  tr: (key: string) => string;
  goal: string;
  panel: boolean;
  wide: boolean;
  autoRead: boolean;
  canClear: boolean;
  panelActions?: ReactNode;
  toggleWide: () => void;
  toggleAutoRead: () => void;
  onClear: () => void;
}) {
  return (
    <header className="flex items-center gap-2 border-b py-2.5 pl-4 pr-3 sm:pl-5">
      <div className="min-w-0 flex-1">
        <b className="block text-base">{tr("s6.tutor.title")}</b>
        <small className="flex items-center gap-1.5 text-muted-foreground">
          <i className="inline-block size-2 rounded-full bg-primary" aria-hidden />
          {goal}
        </small>
      </div>
      {!panel && (
        <Button
          variant="ghost"
          size="icon"
          aria-label={tr(wide ? "s6.tutor.collapse" : "s6.tutor.expand")}
          aria-pressed={wide}
          onClick={toggleWide}
          className="max-lg:hidden"
        >
          {wide ? <Minimize2 /> : <Maximize2 />}
        </Button>
      )}
      <Button
        variant="ghost"
        size="icon"
        aria-label={tr("s6.tutor.autoRead")}
        aria-pressed={autoRead}
        onClick={toggleAutoRead}
        className={cn("max-md:size-11", autoRead && "bg-primary/12 text-primary-text")}
      >
        <Volume2 />
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label={tr("s6.tutor.clear")}
        disabled={!canClear}
        onClick={onClear}
        className="max-md:size-11"
      >
        <Trash2 />
      </Button>
      {panelActions}
    </header>
  );
}
