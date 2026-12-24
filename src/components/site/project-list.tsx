"use client";

import { setFilter, useFilter } from "@/components/site/filter";
import { useEffect, useRef } from "react";

type ProjectItem = { key: string; technologies: string[]; card: React.ReactNode };

/**
 * Filters cards already rendered on the server, and opens each container's doors the first time it
 * comes into view. Without scripts the doors are already open and every project shows.
 */
export function ProjectList({ items, chips }: { items: ProjectItem[]; chips: string[] }) {
  const selected = useFilter();
  const ref = useRef<HTMLUListElement>(null);
  const matches = (item: ProjectItem) => !selected || item.technologies.includes(selected.toLowerCase());
  const shown = items.filter(matches);
  const listed = chips.some((chip) => chip.toLowerCase() === selected?.toLowerCase());
  const options = selected && !listed ? [...chips, selected] : chips;

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.removeAttribute("data-shut");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -80px 0px" }
    );
    // Only what is still below the screen shuts, so nothing closes in front of the visitor.
    // All are measured before any is changed, so the browser lays the page out once, not per card.
    const below = Array.from(ref.current!.querySelectorAll("[data-doors]")).filter((doors) => doors.getBoundingClientRect().top >= innerHeight);
    for (const doors of below) {
      doors.setAttribute("data-shut", "");
      observer.observe(doors);
    }
    return () => observer.disconnect();
  }, []);

  const chip = "min-h-11 rounded border-2 border-input px-4 text-sm font-semibold hover:border-foreground aria-pressed:border-accent aria-pressed:bg-accent aria-pressed:text-accent-foreground";

  return (
    <div className="space-y-6">
      {options.length > 0 && (
        <div role="group" aria-label="Filter projects by technology" className="needs-js flex flex-wrap gap-2">
          <button type="button" className={chip} aria-pressed={!selected} onClick={() => setFilter(null)}>
            All
          </button>
          {options.map((option) => (
            <button key={option} type="button" className={chip} aria-pressed={selected?.toLowerCase() === option.toLowerCase()} onClick={() => setFilter(option)}>
              {option}
            </button>
          ))}
        </div>
      )}
      <p className="sr-only" aria-live="polite">
        {shown.length} of {items.length} projects shown
      </p>
      <ul ref={ref} className="cargo grid gap-5 md:grid-cols-2">
        {items.map((item, i) => (
          <li
            key={item.key}
            data-card
            data-lead={shown[0] === item || (shown.length % 2 === 0 && shown.at(-1) === item) ? "" : undefined}
            hidden={!matches(item)}
            className="group min-w-0 data-[lead]:md:col-span-2"
            style={{ "--vt": `project-${i}` } as React.CSSProperties}
          >
            {item.card}
          </li>
        ))}
      </ul>
    </div>
  );
}
