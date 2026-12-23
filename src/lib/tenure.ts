import type { Content } from "@/lib/content";

type Job = Content["experience"][number];
const NAMES = "janfebmaraprmayjunjulaugsepoctnovdec";

/** "Nov 2026" or "Present" as a count of months; NaN when it cannot be read. */
function month(text = "") {
  const now = new Date();
  if (/^present$/i.test(text.trim())) return now.getUTCFullYear() * 12 + now.getUTCMonth();
  const [, name = "", year] = text.trim().match(/^([a-z]{3})[a-z]* (\d{4})$/i) ?? [];
  const at = NAMES.indexOf(name.toLowerCase());
  return name && at % 3 === 0 ? Number(year) * 12 + at / 3 : NaN;
}

/** Time worked, both end months counted and overlaps once; empty if any date is unreadable. */
export function tenure(jobs: Pick<Job, "dates">[]) {
  const worked = new Set<number>();
  for (const { dates } of jobs) {
    const [from, to] = dates.split(/\s+[-–]\s+/).map((part) => month(part));
    if (!(from <= to)) return "";
    for (let m = from; m <= to; m++) worked.add(m);
  }
  const years = Math.floor(worked.size / 12);
  const months = worked.size % 12;
  return [years && `${years} yr`, months && `${months} mo`].filter(Boolean).join(" ");
}
