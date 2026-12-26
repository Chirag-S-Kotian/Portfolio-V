"use client";

import { SkillIcon } from "@/components/skill-icon";
import { setFilter } from "@/components/site/filter";
import type { Content } from "@/lib/content";
import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

export type Barge = { name: string; deck: { name: string; projects: number[] }[]; hull: string[] };
type Listed = Pick<Content["projects"][number], "title" | "dates" | "href">;

// Barges take these in turn, so neighbouring groups read apart.
const PAINTS = ["paint-1", "paint-2", "paint-3", "paint-4"];
const never = () => () => {};
const PHONE = "(max-width: 639px)";
const watchPhone = (changed: () => void) => {
  const query = matchMedia(PHONE);
  query.addEventListener("change", changed);
  return () => query.removeEventListener("change", changed);
};
const uses = (count: number) => (count === 1 ? "1 project" : `${count} projects`);

/**
 * One barge for each group of skills. Those used in projects are containers on its deck, longer the
 * more projects use them; the rest are stowed in its hull. A container opens its docket: the projects.
 */
export function SkillFleet({ fleet, projects, icons }: { fleet: Barge[]; projects: Listed[]; icons: Record<string, string> }) {
  const [open, setOpen] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const picture = (name: string) => Object.hasOwn(icons, name) && <SkillIcon src={icons[name]} />;
  const ready = useSyncExternalStore(never, () => true, () => false);
  // A phone folds each hull away; the server, and a page without scripts, show them all.
  const phone = useSyncExternalStore(watchPhone, () => matchMedia(PHONE).matches, () => false);
  const [unfolded, setUnfolded] = useState<Record<string, boolean>>({});
  const root = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);

  const most = Math.max(1, ...fleet.flatMap((barge) => barge.deck.map((item) => item.projects.length)));
  const asked = query.trim().toLowerCase();
  const miss = (name: string) => (asked && !name.toLowerCase().includes(asked) ? "" : undefined);
  const names = fleet.flatMap((barge) => [...barge.deck.map((item) => item.name), ...barge.hull]);
  const found = asked ? names.filter((name) => miss(name) === undefined).length : 0;

  const close = (refocus: boolean) => {
    setOpen(null);
    if (refocus) opener.current?.focus({ preventScroll: true });
  };

  // The docket rides in the top layer, so a moving barge cannot trap it.
  const float = useCallback((docket: HTMLDivElement | null) => {
    if (!docket?.showPopover) return;
    docket.popover = "manual";
    docket.showPopover();
  }, []);

  useEffect(() => {
    if (!open || !root.current) return;
    const key = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(null);
      opener.current?.focus({ preventScroll: true });
    };
    const gone = new IntersectionObserver(([entry]) => !entry.isIntersecting && setOpen(null));
    gone.observe(root.current);
    document.addEventListener("keydown", key);
    return () => {
      gone.disconnect();
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div ref={root} className="space-y-6">
      <div className="needs-js flex flex-wrap items-center gap-x-5 gap-y-2">
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => event.key === "Escape" && setQuery("")}
          placeholder="Find a skill"
          aria-label="Find a skill"
          className="min-h-11 w-full max-w-xs rounded border border-input bg-card px-3 placeholder:text-muted-foreground"
        />
        <p role="status" className="text-sm font-semibold text-muted-foreground">
          {asked ? (found === 1 ? "1 match" : `${found} matches`) : ""}
        </p>
      </div>

      <ul data-ready={ready ? "" : undefined} className="cargo fleet flex flex-wrap items-end gap-x-5 gap-y-10">
        {fleet.map((barge, b) => {
          // How much room a barge asks for: a container takes about two lines of the hold.
          const load = barge.deck.length * 2 + barge.hull.length;
          // A search opens the hulls that hold a match.
          const hit = asked !== "" && barge.hull.some((name) => miss(name) === undefined);
          // One or two names take less room than the button that would fold them.
          const short = barge.hull.length <= 2;
          const shown = !phone || short || hit || Boolean(unfolded[barge.name]);
          return (
            <li key={barge.name} className="barge flex max-w-full flex-col justify-end" style={{ flex: `${load} 1 calc(14rem + ${Math.min(load, 24) * 0.9}rem)` }}>
              {barge.deck.length > 0 && (
                <ul className="deck flex flex-wrap items-end gap-1 px-5">
                  {barge.deck.map(({ name, projects: used }) => {
                    const size = used.length / most > 2 / 3 ? 3 : used.length / most > 1 / 3 ? 2 : 1;
                    const chosen = open === name;
                    return (
                      <li key={name} className="max-w-full" style={{ "--least": `${3 + size * 3}rem` } as React.CSSProperties}>
                        <button
                          type="button"
                          disabled={!ready}
                          aria-pressed={chosen}
                          data-miss={miss(name)}
                          onClick={(event) => {
                            opener.current = event.currentTarget;
                            setOpen(chosen ? null : name);
                            // Keeps the chosen container clear of the sheet on a phone.
                            if (!chosen && phone) event.currentTarget.scrollIntoView({ block: "nearest" });
                          }}
                          className={`box container-skill ${chosen ? "paint-0" : PAINTS[b % PAINTS.length]} flex min-h-11 w-full items-center justify-center gap-1.5 px-3 py-1.5 text-sm font-bold`}
                        >
                          {picture(name)}
                          <span className="min-w-0">{name}</span>
                          <span className="shrink-0 whitespace-nowrap text-xs tabular-nums opacity-75" aria-hidden>
                            ×{used.length}
                          </span>
                          <span className="sr-only">, used in {uses(used.length)}</span>
                        </button>
                        {chosen && (
                          <div ref={float} role="group" aria-label={`Projects using ${name}`} className="docket">
                            <div className="flex items-start justify-between gap-3">
                              <p className="display text-xl">
                                {name}
                                <span className="block text-sm font-semibold tracking-normal text-muted-foreground">Used in {uses(used.length)}</span>
                              </p>
                              <button type="button" onClick={() => close(true)} aria-label="Close" className="grid size-11 shrink-0 place-items-center rounded hover:bg-muted">
                                <X className="size-5" />
                              </button>
                            </div>
                            <ul className="docket-list divide-y text-[0.9375rem] leading-snug">
                              {used.map((i) => (
                                <li key={i} className="py-2">
                                  {projects[i].href ? (
                                    <a href={projects[i].href} target="_blank" rel="noopener noreferrer" className="font-semibold underline underline-offset-4">
                                      {projects[i].title}
                                    </a>
                                  ) : (
                                    <span className="font-semibold">{projects[i].title}</span>
                                  )}
                                  <span className="block text-sm text-muted-foreground">{projects[i].dates}</span>
                                </li>
                              ))}
                            </ul>
                            <button
                              type="button"
                              className="btn btn-solid w-full"
                              onClick={() => {
                                close(true);
                                setFilter(name);
                                document.getElementById("projects")?.scrollIntoView();
                              }}
                            >
                              Show these projects
                            </button>
                          </div>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="hull-hold on-sea bg-background text-foreground">
                {barge.name && <h3 className="display min-w-0 text-lg">{barge.name}</h3>}
                {barge.hull.length > 0 && (
                  <details open={shown}>
                    <summary
                      className={`min-h-11 cursor-pointer items-center justify-end text-sm font-semibold underline underline-offset-4 sm:hidden ${short ? "hidden" : "flex"}`}
                      onClick={(event) => {
                        event.preventDefault();
                        setUnfolded({ ...unfolded, [barge.name]: !shown });
                      }}
                    >
                      {phone && shown ? "Show less" : `${barge.hull.length} more`}
                    </summary>
                    <ul className="hull-list" data-long={short ? undefined : ""}>
                      {barge.hull.map((name) => (
                        <li key={name} data-miss={miss(name)}>
                          {picture(name)}
                          {name}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </div>
              <span className="barge-wake" aria-hidden />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
