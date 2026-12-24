"use client";

import { Anchor } from "lucide-react";
import { useEffect, useRef, useState } from "react";

type Stop = { key: string; picture: React.ReactNode; title: React.ReactNode; detail: string; years: string };

type Route = { d: string; width: number; height: number; tops: number[] };

/**
 * A sea chart: one port for each stop, joined by a winding route. The ship sails it, and paints it
 * orange behind, as the page scrolls. Without scripts the ports and cards are all there, unjoined.
 */
export function Voyage({ stops }: { stops: Stop[] }) {
  const chart = useRef<HTMLOListElement>(null);
  const sea = useRef<SVGPathElement>(null);
  const wake = useRef<SVGPathElement>(null);
  const ship = useRef<SVGGElement>(null);
  const [route, setRoute] = useState<Route>();

  // The route goes through wherever the ports ended up, at any width and with any number of them.
  useEffect(() => {
    const list = chart.current!;
    const measure = () => {
      const box = list.getBoundingClientRect();
      const marks = Array.from(list.querySelectorAll("[data-port]"), (port) => port.getBoundingClientRect());
      const ports = marks.map((at) => [Math.round(at.x - box.x + at.width / 2), Math.round(at.y - box.y + at.height / 2)]);
      if (!ports.length) return;
      let [x, y] = ports[0];
      let d = `M${x} 0 C${x + 40} ${y / 3} ${x - 40} ${(y * 2) / 3} ${x} ${y}`;
      for (const [i, [nextX, nextY]] of ports.slice(1).entries()) {
        const half = (nextY - y) / 2;
        // Ports in one column still get a winding route between them.
        const bend = Math.abs(nextX - x) < 40 ? (i % 2 ? -36 : 36) : 0;
        d += ` C${x + bend} ${y + half} ${nextX + bend} ${nextY - half} ${nextX} ${nextY}`;
        [x, y] = [nextX, nextY];
      }
      setRoute({ d, width: Math.round(box.width), height: Math.round(box.height), tops: marks.map((at) => at.y - box.y) });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => observer.disconnect();
  }, [stops.length]);

  useEffect(() => {
    if (!route) return;
    // Held from the start: on leaving the page the refs empty before this listener is taken off.
    const list = chart.current!;
    const boat = ship.current!;
    const painted = wake.current!;
    const path = sea.current!;
    const length = path.getTotalLength();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const sail = () => {
      frame = 0;
      // The ship keeps level with a line a little below the middle of the screen.
      const depth = still ? route.height : window.innerHeight * 0.55 - list.getBoundingClientRect().top;
      let low = 0;
      let high = length;
      // The route only ever heads down, so halving finds the spot at that depth.
      for (let i = 0; i < 16; i++) {
        const middle = (low + high) / 2;
        if (path.getPointAtLength(middle).y < depth) low = middle;
        else high = middle;
      }
      const here = path.getPointAtLength(low);
      const ahead = path.getPointAtLength(Math.min(low + 4, length));
      const behind = path.getPointAtLength(Math.max(low - 4, 0));
      const lean = (Math.atan2(behind.x - ahead.x, ahead.y - behind.y) * 180) / Math.PI;
      boat.setAttribute("transform", `translate(${here.x} ${here.y}) rotate(${lean})`);
      painted.style.strokeDasharray = `${low} ${length}`;
      // Port places were measured with the route: nothing is read from the page after writing to it.
      list.querySelectorAll("[data-port]").forEach((port, i) => port.toggleAttribute("data-reached", route.tops[i] < here.y));
    };
    const soon = () => (frame ||= requestAnimationFrame(sail));
    sail();
    if (still) return;
    window.addEventListener("scroll", soon, { passive: true });
    return () => {
      window.removeEventListener("scroll", soon);
      cancelAnimationFrame(frame);
    };
  }, [route]);

  return (
    <div className="chart relative rounded-2xl border-2 bg-card p-4 text-card-foreground sm:p-8">
      <div className="relative">
        {route && (
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <svg width={route.width} height={route.height} className="overflow-visible">
              <path ref={sea} d={route.d} fill="none" strokeWidth="3" strokeDasharray="2 10" strokeLinecap="round" className="stroke-foreground/40" />
              <path ref={wake} d={route.d} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-accent" />
            </svg>
          </div>
        )}
        {route && (
          // Its own layer, so the ship passes over the ports.
          <svg width={route.width} height={route.height} className="pointer-events-none absolute left-0 top-0 z-[2] overflow-visible" aria-hidden>
            {/* Seen from above, bow pointing down the route. */}
            <g ref={ship}>
              <path d="M-11 -16H11V6L0 20L-11 6Z" className="fill-foreground" />
              <path d="M-6 -12H6V-3H-6Z" className="fill-accent" />
              <path d="M-6 0H6V7H-6Z" className="fill-card" />
            </g>
          </svg>
        )}
        <ol ref={chart}>
        {stops.map((stop) => (
          <li key={stop.key} className="stop">
            <span data-port className="port">
              {stop.picture ?? <Anchor className="size-8" aria-hidden />}
            </span>
            <div className="berth rounded-lg border-2 bg-background p-4 sm:p-5">
              <h3 className="text-lg font-bold sm:text-xl">{stop.title}</h3>
              <p className="text-muted-foreground">{stop.detail}</p>
            </div>
            <p className="when display tabular-nums">{stop.years}</p>
          </li>
        ))}
        </ol>
      </div>
    </div>
  );
}
