import { Stamp } from "@/components/site/stamp";
import { Content, mediaUrl } from "@/lib/content";
import { tenure } from "@/lib/tenure";
import Image from "next/image";
import Markdown from "react-markdown";

/**
 * About as a shipping manifest: who is aboard, where from, what they carry. Every value is the
 * admin's; a field with nothing in it is left off.
 */
export function Manifest({ section, content }: { section: Content["sections"][number]; content: Content }) {
  const { profile, experience, projects, certifications, skills } = content;
  const now = experience.find((job) => job.dates.endsWith("Present"));
  const fields = [
    ["Name", profile.name],
    ["Role", profile.role || now?.title],
    ["Now aboard", now?.company],
    ["Home port", profile.location],
    ["Status", profile.availability],
  ].filter((field): field is [string, string] => !!field[1]);
  const worked = tenure(experience);
  const cargo = [
    { label: "Projects", count: projects.length },
    { label: "Certificates", count: certifications.length },
    { label: "Skills", count: skills.length },
  ].filter((load) => load.count > 0);

  return (
    <section id="about" className="wrap py-20 lg:py-28">
      <article className="manifest relative rounded-sm border-2 border-foreground bg-card text-card-foreground">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-foreground px-5 py-4 sm:px-8">
          <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
            {section.heading && <h2 className="title min-w-0">{section.heading}</h2>}
            {section.intro && <span className="font-semibold text-muted-foreground">{section.intro}</span>}
          </div>
          <span className="flex items-center gap-4">
            <span className="barcode" aria-hidden />
            {profile.initials && <span className="box paint-1 grid h-10 min-w-14 place-items-center px-2 font-bold">{profile.initials}</span>}
          </span>
        </header>

        <div className="grid lg:grid-cols-[19rem_1fr]">
          <div className="space-y-6 border-b-2 border-foreground p-5 sm:p-8 lg:border-b-0 lg:border-r-2">
            {profile.avatar && (
              <div className="relative mx-auto w-44">
                <figure className="-rotate-3 rounded-sm border-2 border-border bg-background p-2 pb-8 shadow-lg transition-transform duration-300 hover:rotate-0">
                  <Image src={mediaUrl(profile.avatar.key)} alt={profile.name} width={320} height={320} sizes="176px" className="aspect-square w-full bg-muted object-cover" />
                </figure>
                {profile.location && <Stamp id="seal-about" ring={profile.location} mark={profile.initials} className="absolute -bottom-6 -right-10 size-24" />}
              </div>
            )}
            <dl>
              {fields.map(([label, value]) => (
                <div key={label} className="border-b border-dashed border-input py-2">
                  <dt className="text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">{label}</dt>
                  <dd className="text-lg font-bold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="p-5 sm:p-8">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-muted-foreground">Cargo description</p>
            <Markdown className="prose cargo-text max-w-[62ch] text-pretty text-lg/[2.5rem] text-card-foreground prose-a:font-bold sm:text-xl/[2.5rem]">{section.body || profile.summary}</Markdown>
          </div>
        </div>

        {(worked || cargo.length > 0) && (
          <ul className="grid grid-cols-2 gap-1.5 border-t-2 border-foreground p-1.5 md:grid-cols-4">
            {worked && (
              <li className="box paint-0 flex flex-col items-center justify-center p-4 text-center">
                <span className="display text-3xl sm:text-4xl">{worked}</span>
                <span className="text-sm font-bold">Experience</span>
              </li>
            )}
            {cargo.map((load, i) => (
              <li key={load.label} className={`box ${i === 1 ? "paint-2" : "paint-1"} flex flex-col items-center justify-center p-4 text-center`}>
                {/* The figure counts up on screen; readers without that get it as it is. */}
                <span className="tally display text-3xl sm:text-4xl" style={{ "--to": load.count } as React.CSSProperties} aria-hidden />
                <span className="sr-only">{load.count} </span>
                <span className="text-sm font-bold">{load.label}</span>
              </li>
            ))}
          </ul>
        )}
      </article>
    </section>
  );
}
