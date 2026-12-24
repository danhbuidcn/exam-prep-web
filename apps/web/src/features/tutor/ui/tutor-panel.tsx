"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Maximize2, Minimize2, Sparkles, X } from "lucide-react";
import { Button } from "@/shared/ui";
import { cn } from "@/shared/lib";
import { t } from "@exam-prep/i18n";
import dynamic from "next/dynamic";
import type { TutorChatProps } from "./tutor-chat";

const TutorChat = dynamic(() => import("./tutor-chat").then((m) => m.TutorChat), { ssr: false });

const OPEN_KEY = "s6.tutor.panel";
const FULL_KEY = "s6.tutor.full";

const HIDDEN_ON = /\/exam\/run\/[^/]+\/?$/;
const PanelContext = createContext<{ open: boolean; setOpen: (open: boolean) => void; full: boolean; setFull: (full: boolean) => void }>({
  open: false,
  setOpen: () => {},
  full: false,
  setFull: () => {},
});

export function TutorPanelProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpenState] = useState(false);
  const [full, setFullState] = useState(false);
  useEffect(() => {
    try {
      setOpenState(localStorage.getItem(OPEN_KEY) === "1");
      setFullState(localStorage.getItem(FULL_KEY) === "1");
    } catch {}
  }, []);
  const save = (key: string, next: boolean) => {
    try {
      localStorage.setItem(key, next ? "1" : "0");
    } catch {}
  };
  const setOpen = (next: boolean) => {
    setOpenState(next);
    save(OPEN_KEY, next);
  };
  const setFull = (next: boolean) => {
    setFullState(next);
    save(FULL_KEY, next);
  };
  return <PanelContext.Provider value={{ open, setOpen, full, setFull }}>{children}</PanelContext.Provider>;
}

export const useTutorPanel = () => useContext(PanelContext);

export function TutorPanel(props: Omit<TutorChatProps, "panelActions">) {
  const { open, setOpen, full, setFull } = useTutorPanel();
  const pathname = usePathname();
  const tr = (key: string) => t(props.locale, key);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  if (HIDDEN_ON.test(pathname) || pathname === `/${props.program}/tutor`) return null;
  if (!open) {
    return (
      <button
        type="button"
        data-testid="tutor-fab"
        aria-label={tr("tutor.fab")}
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-40 flex size-14 items-center justify-center rounded-full bg-gradient-to-br from-violet-600 via-fuchsia-600 to-indigo-500 shadow-lg hover:brightness-110 sm:right-5 lg:bottom-5"
      >
        <span className="flex size-[50px] items-center justify-center rounded-full bg-card text-violet-600 dark:text-violet-300">
          <Sparkles className="size-6" aria-hidden />
        </span>
      </button>
    );
  }
  return (
    <aside
      aria-label={tr("tutor.title")}
      data-testid="tutor-panel"
      data-full={full}
      className={cn(
        "fixed z-50 flex flex-col overflow-hidden border bg-card shadow-2xl",
        full
          ? "inset-0 border-0"
          : "inset-0 border-0 md:inset-auto md:bottom-[4.5rem] md:right-5 md:h-[min(600px,calc(100%-6rem))] md:w-[400px] md:rounded-xl md:border lg:bottom-5",
      )}
    >
      <div className={cn("h-full w-full", full && "mx-auto max-w-[760px]")}>
        <TutorChat
          {...props}
          panelActions={
            <>
              <Button
                variant="ghost"
                size="icon"
                className="hidden md:inline-flex"
                aria-label={tr(full ? "tutor.collapse" : "tutor.expand")}
                aria-pressed={full}
                onClick={() => setFull(!full)}
              >
                {full ? <Minimize2 /> : <Maximize2 />}
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="max-md:size-11"
                aria-label={tr("tutor.closePanel")}
                onClick={() => setOpen(false)}
              >
                <X />
              </Button>
            </>
          }
        />
      </div>
    </aside>
  );
}
