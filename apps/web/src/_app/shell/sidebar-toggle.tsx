"use client";

import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { t, type Locale } from "@exam-prep/i18n";
import { cn } from "@/shared/lib";

const STORAGE_KEY = "sidebar";

function toggleSidebar() {
  const hidden = document.documentElement.dataset.sidebar !== "hidden";
  if (hidden) document.documentElement.dataset.sidebar = "hidden";
  else delete document.documentElement.dataset.sidebar;
  try {
    localStorage.setItem(STORAGE_KEY, hidden ? "hidden" : "shown");
  } catch {}
}

export function SidebarHideButton({ locale, className }: { locale: Locale; className?: string }) {
  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label={t(locale, "hideSidebar")}
      title={t(locale, "hideSidebar")}
      className={cn(
        "flex size-9 items-center justify-center rounded-lg text-foreground/70 hover:bg-muted hover:text-foreground",
        className,
      )}
    >
      <PanelLeftClose className="size-5" aria-hidden />
    </button>
  );
}

export function SidebarShowButton({ locale }: { locale: Locale }) {
  return (
    <button
      type="button"
      onClick={toggleSidebar}
      aria-label={t(locale, "showSidebar")}
      title={t(locale, "showSidebar")}
      className="sidebar-show-button fixed top-3 left-3 z-30 size-9 items-center justify-center rounded-lg border bg-card text-foreground/70 shadow-sm hover:bg-muted hover:text-foreground"
    >
      <PanelLeftOpen className="size-5" aria-hidden />
    </button>
  );
}

export const SIDEBAR_STORAGE_SCRIPT = `try{if(localStorage.getItem("${STORAGE_KEY}")==="hidden")document.documentElement.dataset.sidebar="hidden"}catch(e){}`;
