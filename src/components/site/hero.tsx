import { Icon } from "@/components/icon";
import { Scene } from "@/components/site/scene";
import { Content, mediaUrl } from "@/lib/content";
import { MapPin } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Markdown from "react-markdown";

export function Hero({ section, content }: { section: Content["sections"][number]; content: Content }) {
  const { profile, socials, skills, nav } = content;
  const resume = profile.resume ? nav.find((item) => item.href === "/resume") : undefined;
  // The ship carries real skills: two rows, the upper one shorter.
  const short = skills.filter((skill) => skill.length <= 9).slice(0, 7);
  const cargo = [short.slice(0, 3), short.slice(3)].filter((row) => row.length);

  return (
    <Scene id="hero" className="harbour relative flex min-h-[calc(100svh-4rem)] flex-col overflow-hidden">
      <div className="stars" aria-hidden />
      <div className="orb hidden lg:dark:block" aria-hidden />
      <div className="gulls" aria-hidden>
        {[0, 1, 2].map((i) => (
          <svg key={i} viewBox="0 0 24 10">
            <path d="M1 8Q6 1 12 7Q18 1 23 8" fill="none" stroke="currentColor" strokeWidth="1.8" />
          </svg>
        ))}
      </div>
      <div className="wrap relative z-10 grid flex-1 items-center gap-8 pt-10 lg:grid-cols-[minmax(0,1fr)_var(--rig)] lg:pt-8">
        <div className="min-w-0 space-y-6 lg:space-y-5">
          <h1 className="display text-[clamp(2.75rem,min(1.4rem+5.4vw,11.5svh),5.5rem)]">
            <span className="rise inline-block">{section.heading || profile.name}</span>{" "}
            {profile.role && <span className="rise mt-4 block text-[clamp(1.25rem,1rem+1.2vw,1.875rem)] font-semibold leading-tight [font-stretch:110%]">{profile.role}</span>}
          </h1>
          {section.intro && <p className="text-base font-semibold text-muted-foreground">{section.intro}</p>}
          <div className="rise max-w-[58ch] space-y-3 text-lg leading-relaxed [&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-4" style={{ animationDelay: "0.1s" }}>
            <Markdown>{section.body}</Markdown>
          </div>
          <div className="flex flex-wrap gap-3">
            {resume && (
              <Link href={resume.href} className="btn btn-solid">
                <Icon name={resume.icon} className="size-4" />
                {resume.label}
              </Link>
            )}
            {socials.map((social) => (
              <a key={social.name} href={social.url} target={social.url.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" aria-label={social.name} className={social.navbar ? "btn btn-line size-11 px-0 md:hidden" : "btn btn-line"}>
                <Icon name={social.icon} className="size-4" />
                {!social.navbar && social.name}
              </a>
            ))}
          </div>
          {profile.availability && <p className="available flex items-center gap-2.5 text-sm font-semibold">{profile.availability}</p>}
          {profile.location && (
            <p className="flex items-center gap-2 text-sm font-semibold">
              <MapPin className="size-4" aria-hidden />
              {profile.locationLink ? (
                <a href={profile.locationLink} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                  {profile.location}
                </a>
              ) : (
                profile.location
              )}
            </p>
          )}
        </div>

        {profile.avatar && (
          <div className="crane self-stretch lg:-mt-8">
            <div className="jib" aria-hidden />
            <div className="trolley" aria-hidden />
            <div className="lower">
              <div className="sway">
                <div className="rig">
                  <div className="spreader" aria-hidden />
                  <figure className="box paint-1 p-3">
                    <Image
                      src={mediaUrl(profile.avatar.key)}
                      alt={profile.name}
                      width={512}
                      height={512}
                      sizes="(min-width: 1024px) 500px, 80vw"
                      priority
                      className="aspect-square w-full rounded-sm bg-muted object-cover"
                    />
                    <figcaption className="display pt-3 text-center text-lg">{profile.name}</figcaption>
                  </figure>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="sea" aria-hidden>
        <div className="wave wave-far" />
        <div className="depart absolute inset-0">
          <div className="ship">
            <div className="bob">
              {cargo.map((row, r) => (
                <div key={r} className="flex justify-center gap-0.5 px-[9%] [&>span]:text-[0.5625rem] sm:[&>span]:text-[0.6875rem]" style={{ paddingRight: r === 0 ? "27%" : "17%" }}>
                  {row.map((skill, i) => (
                    <span key={skill} style={{ "--i": i + (r ? 0 : (cargo[1]?.length ?? 0)) } as React.CSSProperties} className={`box paint-${[1, 2, 0][(r * 2 + i) % 3]} h-9 min-w-0 flex-1 truncate px-1 text-center font-bold leading-8`}>
                      {skill}
                    </span>
                  ))}
                </div>
              ))}
              <svg className="hull" viewBox="0 0 400 56" preserveAspectRatio="none">
                <path d="M4 6H396L370 52H42Z" fill="hsl(var(--hull))" />
                <path d="M4 6H396L391 15H9Z" fill="hsl(var(--accent))" />
                <path d="M346 6V-22h34V6Z" fill="hsl(var(--sea-ink))" />
                <path d="M352-16h8v8h-8Zm14 0h8v8h-8Z" fill="hsl(var(--sea))" />
              </svg>
            </div>
          </div>
        </div>
        <div className="lighthouse">
          <span className="beam" />
          <svg className="h-28 w-11" viewBox="0 0 44 112">
            <path d="M10 112 15 28h14l5 84Z" fill="hsl(var(--foreground))" />
            <path d="M13.6 52h16.8l1.2 20H12.4ZM12 92h20l1 16H11Z" fill="hsl(var(--accent))" />
            <path d="M13 28h18v-5H13Z" fill="hsl(var(--sea))" />
            <path d="M16 23h12V10H16Z" fill="hsl(var(--orb))" />
            <path d="M13 10 22 0l9 10Z" fill="hsl(var(--accent))" />
          </svg>
        </div>
        <div className="wave wave-near" />
      </div>
    </Scene>
  );
}
