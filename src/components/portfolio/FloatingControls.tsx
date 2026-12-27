"use client";

import { useTheme } from "next-themes";
import { inkThemeTransition } from "@/lib/inkTransition";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function FloatingControls() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
      <button
        className="w-12 h-12 rounded-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shadow-xl flex items-center justify-center text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white transition-colors hover:scale-110 active:scale-95 overflow-hidden"
        onClick={() => {
          const newTheme = theme === "dark" ? "light" : "dark";
          inkThemeTransition(newTheme, setTheme);
        }}
        aria-label="Toggle Theme"
      >
        {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
      </button>
    </div>
  );
}
