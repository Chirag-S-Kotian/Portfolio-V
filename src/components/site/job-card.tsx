import { SkillIcon } from "@/components/skill-icon";
import { Content, mediaUrl } from "@/lib/content";
import { tenure } from "@/lib/tenure";
import {
  Activity, ArrowUpRight, Briefcase, CalendarDays, Cloud, Code, Container, Database, GitBranch, Globe, InfinityIcon, MapPin,
  Network, Server, ShieldCheck, ShipWheel, Smartphone, Terminal, Workflow, type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Markdown from "react-markdown";

type Job = Content["experience"][number];

// Used when the admin has no picture for a skill. First match wins.
const FALLBACKS: [RegExp, LucideIcon][] = [
  [/devsecops|secur|\biam\b/i, ShieldCheck],
  [/kubern|k8s|helm/i, ShipWheel],
  [/docker|container/i, Container],
  [/ci\/?cd|\bgit|jenkins/i, GitBranch],
  [/devops/i, InfinityIcon],
  [/linux|bash|shell/i, Terminal],
  [/network|nginx|vpc|dns/i, Network],
  [/sql|mongo|database|redis/i, Database],
  [/monitor|grafana|prometheus|logging/i, Activity],
  [/automat|terraform|ansible|infra/i, Workflow],
  [/aws|azure|gcp|cloud/i, Cloud],
  [/flutter|android|\bios\b|mobile/i, Smartphone],
  [/back-?end|\bapi|server|node/i, Server],
  [/front-?end|web|react/i, Globe],
];

/** Columns of 12 per card: a long or unmatched one fills a row, two short neighbours halve one. */
export function spans(jobs: Job[]) {
  const size = jobs.map((job) => job.description.length || 1);
  const out: number[] = [];
  while (out.length < jobs.length) {
    const [a, b] = size.slice(out.length);
    if (!b || Math.max(a, b) > 600 || Math.max(a, b) > 2 * Math.min(a, b)) out.push(12);
    else out.push(6, 6);
  }
  return out;
}

export function JobCard({ job, icons, span }: { job: Job; icons: Record<string, string>; span: number }) {
  const pictures = new Map(Object.entries(icons).map(([name, src]) => [name.toLowerCase(), src]));
  const facts: [LucideIcon, string][] = [
    [CalendarDays, [job.dates, tenure([job])].filter(Boolean).join(" · ")],
    [Briefcase, job.kind],
    [MapPin, job.location],
  ];
  return (
    <li className="job" style={{ "--span": span } as React.CSSProperties}>
      <div className="box paint-1 h-full p-1.5">
        <article className="relative isolate flex h-full flex-col gap-4 overflow-hidden rounded-sm bg-card p-4 text-card-foreground sm:p-6">
          <span className="halftone" aria-hidden />
          <div className="flex items-center gap-5">
            <div className="relative isolate m-2 size-14 shrink-0">
              <span className="burst" aria-hidden />
              {job.logo ? (
                <Image src={mediaUrl(job.logo.key)} alt="" width={96} height={96} className="size-14 rounded border-2 border-foreground bg-white object-contain p-1" />
              ) : (
                <span className="grid size-14 place-items-center rounded bg-primary text-2xl font-bold text-primary-foreground" aria-hidden>
                  {Array.from(job.company)[0]}
                </span>
              )}
            </div>
            <div className="min-w-0 space-y-1">
              {/* The admin ends an ongoing role's dates with "Present". */}
              {job.dates.endsWith("Present") && (
                <p className="available flex w-fit items-center gap-2 rounded-sm bg-muted px-2 py-1 text-xs font-bold uppercase">Current</p>
              )}
              <h3 className="display text-2xl">{job.title}</h3>
              <p className="font-bold">
                {job.href ? (
                  <a href={job.href} target="_blank" rel="noopener noreferrer" className="text-link underline-offset-4 hover:underline">
                    {job.company}
                    <ArrowUpRight className="ml-1 inline size-4" aria-hidden />
                  </a>
                ) : (
                  job.company
                )}
              </p>
            </div>
          </div>
          <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold text-muted-foreground">
            {facts
              .filter(([, text]) => text)
              .map(([Mark, text], i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <Mark className="mt-1 size-4 shrink-0" aria-hidden />
                  <span className="min-w-0">{text}</span>
                </li>
              ))}
          </ul>
          {job.description && <Markdown className="duties prose max-w-none">{job.description}</Markdown>}
          {job.technologies.length > 0 && (
            <ul className="mt-auto flex flex-wrap gap-1.5 pt-1">
              {job.technologies.map((name) => {
                const Mark = FALLBACKS.find(([test]) => test.test(name))?.[1] ?? Code;
                const fallback = <Mark className="mr-1.5 h-4 w-4 shrink-0" aria-hidden />;
                const src = pictures.get(name.toLowerCase());
                return (
                  <li key={name} className="flex items-center rounded-sm bg-muted px-2 py-1 text-[0.8125rem] font-semibold">
                    {src ? <SkillIcon src={src} fallback={fallback} /> : fallback}
                    {name}
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </div>
    </li>
  );
}
