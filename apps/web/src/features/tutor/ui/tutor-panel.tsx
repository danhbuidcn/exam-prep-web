"use client";

import { createContext, useContext, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink, X } from "lucide-react";
import { Button } from "@/shared/ui";
import { t } from "@exam-prep/i18n";
import dynamic from "next/dynamic";
import type { TutorChatProps } from "./tutor-chat";

const TutorChat = dynamic(() => import("./tutor-chat").then((m) => m.TutorChat), { ssr: false });

const OPEN_KEY = "s6.tutor.panel";
const PanelContext = createContext<{ open: boolean; setOpen: (open: boolean) => void }>({ open: false, setOpen: () => {} });

export function TutorPanelProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpenState] = useState(false);
  useEffect(() => {
    try {
      setOpenState(localStorage.getItem(OPEN_KEY) === "1");
    } catch {}
  }, []);
  const setOpen = (next: boolean) => {
    setOpenState(next);
    try {
      localStorage.setItem(OPEN_KEY, next ? "1" : "0");
    } catch {}
  };
  return <PanelContext.Provider value={{ open, setOpen }}>{children}</PanelContext.Provider>;
}

export const useTutorPanel = () => useContext(PanelContext);

export function TutorPanel(props: Omit<TutorChatProps, "panelActions">) {
  const { open, setOpen } = useTutorPanel();
  const pathname = usePathname();
  if (!open || pathname === `/${props.program}/tutor`) return null;
  return (
    <aside
      aria-label={t(props.locale, "tutor.title")}
      data-testid="tutor-panel"
      className="sticky top-0 hidden h-screen w-[420px] shrink-0 border-l bg-card lg:flex"
    >
      <TutorChat
        {...props}
        panelActions={
          <>
            <Button
              variant="ghost"
              size="icon"
              nativeButton={false}
              render={<Link href={`/${props.program}/tutor`} onClick={() => setOpen(false)} />}
              aria-label={t(props.locale, "tutor.openPage")}
            >
              <ExternalLink />
            </Button>
            <Button variant="ghost" size="icon" aria-label={t(props.locale, "tutor.closePanel")} onClick={() => setOpen(false)}>
              <X />
            </Button>
          </>
        }
      />
    </aside>
  );
}
