"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";

/** Holds the animated harbour: its loops stop off screen, and on request. */
export function Scene({ className, children, ...props }: React.ComponentProps<"section">) {
  const ref = useRef<HTMLElement>(null);
  const [still, setStill] = useState(false);

  useEffect(() => {
    const section = ref.current!;
    const observer = new IntersectionObserver(([entry]) => section.toggleAttribute("data-away", !entry.isIntersecting));
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  return (
    <section {...props} ref={ref} className={className} data-still={still ? "" : undefined}>
      {children}
      {/* Not "Pause …": that name belongs to the video previews. */}
      <button
        type="button"
        onClick={() => setStill(!still)}
        aria-label={still ? "Start animation" : "Stop animation"}
        title={still ? "Start animation" : "Stop animation"}
        className="needs-js motion-toggle on-sea absolute right-2 top-1 z-10 lg:right-3 lg:top-8 flex min-h-9 min-w-9 items-center justify-center gap-2 rounded bg-black/45 px-3 text-xs font-semibold text-white"
      >
        {still ? <Play className="size-3" /> : <Pause className="size-3" />}
        <span className="hidden xl:inline">{still ? "Start animation" : "Stop animation"}</span>
      </button>
    </section>
  );
}
