"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("snapresize-theme", next ? "dark" : "light");
    } catch {
      // ignore storage errors
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#d9cbb0] bg-[#fffcf5] px-2.5 text-xs font-medium text-[#23452f] transition hover:border-[#23452f]/40 hover:bg-[#ebe1cc] dark:border-[#2e523b] dark:bg-[#1a3323] dark:text-[#f5eddc] dark:hover:border-[#ff7a59]/60 dark:hover:bg-[#23452f]"
    >
      {mounted ? (
        dark ? (
          <>
            <Sun className="h-3.5 w-3.5 text-[#ff7a59]" />
            <span className="hidden sm:inline">Light</span>
          </>
        ) : (
          <>
            <Moon className="h-3.5 w-3.5 text-[#23452f]" />
            <span className="hidden sm:inline">Dark</span>
          </>
        )
      ) : (
        <span className="h-3.5 w-3.5" />
      )}
    </button>
  );
}