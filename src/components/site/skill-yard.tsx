"use client";

import { SkillIcon } from "@/components/skill-icon";
import { setFilter, useFilter } from "@/components/site/filter";

/** The painted skills were used in a project and filter the list; the chosen one turns orange. */
export function SkillYard({ skills, icons, used }: { skills: string[]; icons: Record<string, string>; used: string[] }) {
  const selected = useFilter();
  // The ones that do something come first, not scattered through the rest.
  const ordered = [...used, ...skills.filter((skill) => !used.includes(skill))];
  return (
    <div className="space-y-4">
      <ul className="cargo flex flex-wrap items-center gap-1.5">
        {ordered.map((skill) => {
          const picks = used.includes(skill);
          const body = (
            <>
              {icons[skill] && <SkillIcon src={icons[skill]} />}
              {skill}
            </>
          );
          const shape = "flex min-h-11 w-full items-center justify-center px-4 text-sm font-semibold";
          return (
            <li key={skill}>
              {picks ? (
                <button
                  type="button"
                  aria-pressed={selected === skill}
                  onClick={() => {
                    setFilter(selected === skill ? null : skill);
                    if (selected !== skill) document.getElementById("projects")?.scrollIntoView();
                  }}
                  className={`box ${selected === skill ? "paint-0" : "paint-1"} ${shape} transition-transform duration-200 hover:-translate-y-1`}
                >
                  {body}
                </button>
              ) : (
                <span className="flex items-center rounded-sm bg-muted px-2 py-1 text-[0.8125rem] font-semibold text-muted-foreground">{body}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
