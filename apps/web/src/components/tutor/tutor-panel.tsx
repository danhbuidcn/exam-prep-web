"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { TutorChat, type TutorChatProps } from "./tutor-chat";

const OPEN_KEY = "s6.tutor.panel";
const PanelContext = createContext<{ open: boolean; setOpen: (open: boolean) => void }>({ open: false, setOpen: () => {} });

/** Open/closed state of the AI tutor side panel, kept across pages and reloads. */
export function TutorPanelProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpenState] = useState(false);
  useEffect(() => {
    try {
      setOpenState(localStorage.getItem(OPEN_KEY) === "1");
    } catch {
      // Storage blocked: the panel starts closed.
    }
  }, []);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    try {
      localStorage.setItem(OPEN_KEY, next ? "1" : "0");
    } catch {
      // Not saved; it still works until the page closes.
    }
  };
  return <PanelContext.Provider value={{ open, setOpen }}>{children}</PanelContext.Provider>;
}

export const useTutorPanel = () => useContext(PanelContext);

/** The side panel (from 1024px): sits beside the page, so the page narrows instead of being covered. Hidden on the tutor page itself. */
export function TutorPanel(props: Omit<TutorChatProps, "panelActions">) {
  const { open, setOpen } = useTutorPanel();
  const pathname = usePathname();
  if (!open || pathname === `/${props.program}/tutor`) return null;
  return (
    <aside aria-label={t(props.locale, "s6.tutor.title")} data-testid="tutor-panel" className="sticky top-0 hidden h-screen w-[420px] shrink-0 border-l bg-card lg:flex">
      <TutorChat
        {...props}
        panelActions={
          <>
            <Button variant="ghost" size="icon" nativeButton={false} render={<Link href={`/${props.program}/tutor`} onClick={() => setOpen(false)} />} aria-label={t(props.locale, "s6.tutor.openPage")}>
              <ExternalLink />
            </Button>
            <Button variant="ghost" size="icon" aria-label={t(props.locale, "s6.tutor.closePanel")} onClick={() => setOpen(false)}>
              <X />
            </Button>
          </>
        }
      />
    </aside>
  );
}
