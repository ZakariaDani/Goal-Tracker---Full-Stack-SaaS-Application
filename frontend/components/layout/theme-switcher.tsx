"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

export function ThemeSwitcher() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";

  const toggleTheme = () => {
    setTheme(isDark ? "light" : "dark");
  };

  return (
    <button
      onClick={toggleTheme}
      className="relative inline-flex h-10 w-20 items-center rounded-full border-2 border-input bg-background transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
      aria-label="Toggle theme"
      dir="ltr"
    >
      {/* Track background */}
      <span
        className={`absolute inset-0 rounded-full transition-colors ${
          isDark ? "bg-slate-800" : "bg-blue-100"
        }`}
      />

      {/* Sliding circle */}
      <span
        className={`relative z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-lg transition-transform duration-300 ${
          isDark ? "translate-x-10" : "translate-x-1"
        }`}
      >
        {isDark ? (
          <Moon className="h-4 w-4 text-slate-800" />
        ) : (
          <Sun className="h-4 w-4 text-yellow-500" />
        )}
      </span>

      {/* Sun icon (left side) */}
      <Sun
        className={`absolute left-2 h-4 w-4 transition-opacity ${
          isDark ? "opacity-40 text-slate-400" : "opacity-0"
        }`}
      />

      {/* Moon icon (right side) */}
      <Moon
        className={`absolute right-2 h-4 w-4 transition-opacity ${
          isDark ? "opacity-0" : "opacity-40 text-slate-400"
        }`}
      />
    </button>
  );
}
