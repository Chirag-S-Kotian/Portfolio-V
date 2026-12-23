"use client";

import { RotateCw, X } from "lucide-react";
import { useState } from "react";

/** A service is a container: the name on its doors, the detail on the other side. */
export function ServiceCard({ title, description, technologies }: { title: string; description: string; technologies: string[] }) {
  const [flipped, setFlipped] = useState(false);
  const detail = !!description || technologies.length > 0;
  return (
    <li className="flip min-h-48" data-flipped={flipped ? "" : undefined}>
      <div className="flip-inner">
        <div className={`flip-face flip-front box paint-1 flex min-h-32 items-center p-6`}>
          <h3 className="display text-2xl sm:text-3xl">{title}</h3>
        </div>
        {detail && (
          <div className={`flip-face flip-back box paint-1 p-2`}>
            <div className="flex h-full flex-col gap-3 rounded-sm bg-card p-4 pb-14 text-card-foreground">
              <p className="text-base">{description}</p>
              {technologies.length > 0 && (
                <ul className="flex flex-wrap gap-1.5">
                  {technologies.map((name) => (
                    <li key={name} className="rounded-sm bg-muted px-2 py-1 text-[0.8125rem] font-semibold">
                      {name}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
      {detail && (
        <button
          type="button"
          aria-expanded={flipped}
          aria-label={`${flipped ? "Close" : "Open"} ${title}`}
          onClick={() => setFlipped(!flipped)}
          className={`flip-button ${flipped ? "bg-primary text-primary-foreground" : "paint-1 text-[hsl(var(--on))]"}`}
        >
          {flipped ? <X className="size-5" /> : <RotateCw className="size-5" />}
        </button>
      )}
    </li>
  );
}
