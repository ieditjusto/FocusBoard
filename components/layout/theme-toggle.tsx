"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { MoonStar, SunMedium } from "lucide-react";

type ThemeMode = "light" | "dark" | "system";

interface ThemeToggleProps {
  onThemeChange?: (mode: ThemeMode) => void;
}

export function ThemeToggle({ onThemeChange }: ThemeToggleProps) {
  const { setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <Button variant="ghost" size="icon" aria-label="Toggle theme" disabled>
        <SunMedium className="h-5 w-5" />
      </Button>
    );
  }

  const toggle = () => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    setTheme(next);
    onThemeChange?.(next);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggle}
      aria-label={`Activate ${resolvedTheme === "dark" ? "light" : "dark"} mode`}
    >
      {resolvedTheme === "dark" ? <SunMedium className="h-5 w-5" /> : <MoonStar className="h-5 w-5" />}
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}
