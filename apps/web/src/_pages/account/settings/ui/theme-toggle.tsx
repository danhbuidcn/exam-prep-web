"use client";

import { useEffect, useState, useTransition } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { t, type Locale } from "@exam-prep/i18n";
import { setThemeAction } from "@/components/shell/actions";

type Theme = "system" | "light" | "dark";

export function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
  try {
    localStorage.setItem("theme", theme);
  } catch {}
}

const OPTIONS = [
  ["system", Monitor, "themeSystem"],
  ["light", Sun, "themeLight"],
  ["dark", Moon, "themeDark"],
] as const;

export function ThemeToggle({ initial, locale }: { initial: Theme; locale: Locale }) {
  const [theme, setTheme] = useState<Theme>(initial);
  const [, start] = useTransition();

  useEffect(() => {
    applyTheme(initial);
  }, [initial]);

  useEffect(() => {
    if (theme !== "system") return;
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const on = () => applyTheme("system");
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [theme]);

  return (
    <div role="group" aria-label={t(locale, "theme")} className="inline-flex rounded-lg bg-muted p-0.5">
      {OPTIONS.map(([value, Icon, key]) => (
        <button
          key={value}
          type="button"
          title={t(locale, key)}
          aria-label={t(locale, key)}
          aria-pressed={theme === value}
          onClick={() => {
            setTheme(value);
            applyTheme(value);
            start(() => setThemeAction(value));
          }}
          className={cn(
            "rounded-md p-1.5 transition-colors",
            theme === value ? "bg-card text-primary-text shadow-sm" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <Icon className="size-4" aria-hidden />
        </button>
      ))}
    </div>
  );
}
