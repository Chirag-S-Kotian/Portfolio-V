"use client";

import { useEffect, useRef, useState } from "react";

/** Links to the page's sections that mark, and keep in view, the one being read. */
export function SectionBar({ links }: { links: { key: string; label: string }[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState("");
  const keys = links.map((link) => link.key).join(" ");

  useEffect(() => {
    // A thin line just above the middle of the screen: whatever crosses it is being read.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) if (entry.isIntersecting) setCurrent(entry.target.id);
      },
      { rootMargin: "-40% 0px -59% 0px" }
    );
    // The hero is watched too, so scrolling back up clears the mark.
    for (const key of ["hero", ...keys.split(" ")]) {
      const section = document.getElementById(key);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [keys]);

  useEffect(() => {
    const item = ref.current?.querySelector<HTMLElement>("[aria-current]")?.parentElement;
    // Only the bar moves: scrollIntoView would also interrupt the page's own scroll.
    if (item) ref.current!.scrollTo({ left: item.offsetLeft - 20, behavior: "smooth" });
  }, [current]);

  return (
    <nav aria-label="Sections" className="sections sticky top-0 z-30 border-b bg-background md:top-16">
      <ul ref={ref} className="wrap relative flex gap-5 overflow-x-auto [scrollbar-width:none]">
        {links.map((link) => (
          <li key={link.key} className="shrink-0">
            <a
              href={`#${link.key}`}
              aria-current={current === link.key ? "location" : undefined}
              className="flex min-h-11 items-center border-b-2 border-transparent text-sm font-semibold text-muted-foreground focus-visible:-outline-offset-4 aria-[current]:border-accent aria-[current]:text-foreground"
            >
              {link.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
