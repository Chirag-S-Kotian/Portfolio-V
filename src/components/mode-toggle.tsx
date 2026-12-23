"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { flushSync } from "react-dom";

export function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  const toggle = (event: React.MouseEvent) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return setTheme(next);
    const box = event.currentTarget.getBoundingClientRect();
    root.style.setProperty("--x", `${box.x + box.width / 2}px`);
    root.style.setProperty("--y", `${box.y + box.height / 2}px`);
    root.dataset.theming = "";
    const transition = document.startViewTransition(() => {
      root.classList.toggle("dark", next === "dark");
      flushSync(() => setTheme(next));
    });
    transition.finished.finally(() => delete root.dataset.theming);
  };

  return (
    <button type="button" onClick={toggle} aria-label="Switch between day and night" className="needs-js grid size-11 shrink-0 place-items-center rounded hover:bg-muted [&_svg]:transition-transform [&_svg]:duration-500 hover:[&_svg]:rotate-45">
      <Sun className="size-5 dark:hidden" />
      <Moon className="hidden size-5 dark:block" />
    </button>
  );
}
