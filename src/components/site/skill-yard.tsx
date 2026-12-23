"use client";

import { SkillIcon } from "@/components/skill-icon";
import { setFilter, useFilter } from "@/components/site/filter";
import { Pause, Play } from "lucide-react";
import { useState } from "react";

// Outwards from the centre: how many each ring holds, how far out it is (% of the screen) and where it starts.
const RINGS = [
  { holds: 1, rx: 0, ry: 0, from: 0 },
  { holds: 6, rx: 17, ry: 17, from: -90 },
  { holds: 10, rx: 30, ry: 31, from: -90 },
  { holds: 13, rx: 43, ry: 44, from: -84 },
];

type Used = { name: string; count: number };

/** All the rings hold. Skills past it are listed with the ones beyond range. */
const RANGE = RINGS.reduce((sum, ring) => sum + ring.holds, 0);

/** Where the n-th most used skill sits. */
function place(index: number, total: number) {
  let first = 0;
  for (const ring of RINGS) {
    if (index < first + ring.holds) {
      const here = Math.min(ring.holds, total - first);
      const turn = ring.from + ((index - first) * 360) / here;
      const at = (turn * Math.PI) / 180;
      return {
        "--x": `${(50 + ring.rx * Math.cos(at)).toFixed(2)}%`,
        "--y": `${(50 + ring.ry * Math.sin(at)).toFixed(2)}%`,
        // The share of a turn from where the beam starts, so each lights as it passes.
        "--at": ((((turn + 90) % 360) + 360) / 360 % 1).toFixed(3),
      } as React.CSSProperties;
    }
    first += ring.holds;
  }
}

/**
 * The skills used in projects are contacts on a radar, the most used in the middle, and filter the
 * list; the chosen one turns orange. The rest sit beyond its range.
 */
export function SkillYard({ skills, icons, used }: { skills: string[]; icons: Record<string, string>; used: Used[] }) {
  const selected = useFilter();
  const [stopped, setStopped] = useState(false);
  const ranged = used.slice(0, RANGE);
  const counted = new Set(ranged.map((skill) => skill.name));
  const beyond = skills.filter((skill) => !counted.has(skill));

  return (
    <div className="space-y-6">
      {ranged.length > 0 && (
        <div className="radar on-sea relative rounded-2xl bg-background text-foreground" data-stopped={stopped ? "" : undefined}>
          <div className="radar-screen" aria-hidden>
            {RINGS.slice(1).map((ring) => (
              <span key={ring.rx} className="radar-ring" style={{ width: `${ring.rx * 2}%`, height: `${ring.ry * 2}%` }} />
            ))}
            <span className="radar-sweep" />
          </div>
          <ul className="radar-field flex flex-wrap items-center justify-center gap-2 p-5">
            {ranged.map(({ name, count }, i) => (
              <li key={name} className="radar-item" style={place(i, ranged.length)}>
                <button
                  type="button"
                  aria-pressed={selected === name}
                  onClick={() => {
                    setFilter(selected === name ? null : name);
                    if (selected !== name) document.getElementById("projects")?.scrollIntoView();
                  }}
                  className={`radar-chip flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-full border-2 px-4 text-sm font-bold ${
                    selected === name ? "border-transparent bg-accent text-accent-foreground" : i === 0 ? "radar-core min-h-20 px-6 text-xl" : ""
                  }`}
                >
                  {icons[name] && <SkillIcon src={icons[name]} />}
                  {name}
                  <span className="text-xs tabular-nums opacity-70" aria-hidden>
                    ×{count}
                  </span>
                  <span className="sr-only">, used in {count === 1 ? "1 project" : `${count} projects`}</span>
                </button>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setStopped(!stopped)} className="needs-js radar-toggle absolute bottom-2 right-2 min-h-9 items-center gap-2 rounded px-3 text-xs font-semibold opacity-80 hover:bg-muted/20">
            {stopped ? <Play className="size-3" /> : <Pause className="size-3" />}
            {stopped ? "Start the radar" : "Stop the radar"}
          </button>
        </div>
      )}

      {beyond.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-1.5">
          {beyond.map((skill) => (
            <li key={skill} className="flex items-center rounded-full border border-dashed border-input px-3 py-1 text-[0.8125rem] font-semibold text-muted-foreground">
              {icons[skill] && <SkillIcon src={icons[skill]} />}
              {skill}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
