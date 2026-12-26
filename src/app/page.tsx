import { Icon } from "@/components/icon";
import { ProjectCard } from "@/components/project-card";
import { CertCard } from "@/components/site/cert-card";
import { CopyEmail } from "@/components/site/copy-email";
import { Heading } from "@/components/site/heading";
import { Hero } from "@/components/site/hero";
import { JobCard, spans } from "@/components/site/job-card";
import { Manifest } from "@/components/site/manifest";
import { Mascot } from "@/components/site/mascot";
import { SectionBar } from "@/components/site/section-bar";
import { ServiceCard } from "@/components/site/service-card";
import { Voyage } from "@/components/site/voyage";
import { ProjectList } from "@/components/site/project-list";
import { Barge, SkillFleet } from "@/components/site/skill-fleet";
import { Content, getContent, mediaUrl } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import Image from "next/image";
import { Fragment } from "react";
import Markdown from "react-markdown";

type Section = Content["sections"][number];

const CHIPS = 8;

/** Technologies shared by two or more projects, most used first. */
function shared(projects: Content["projects"]) {
  const seen = new Map<string, { name: string; count: number }>();
  for (const project of projects) {
    for (const name of project.technologies) {
      const entry = seen.get(name.toLowerCase()) ?? { name, count: 0 };
      entry.count += 1;
      seen.set(name.toLowerCase(), entry);
    }
  }
  return Array.from(seen.values())
    .filter((entry) => entry.count > 1)
    .sort((a, b) => b.count - a.count)
    .slice(0, CHIPS)
    .map((entry) => entry.name);
}

function Intro({ section }: { section: Section }) {
  return (
    <div className="space-y-4">
      <Heading heading={section.heading} intro={section.intro} />
      {section.body && <Markdown className="prose max-w-[65ch]">{section.body}</Markdown>}
    </div>
  );
}

const linked = (text: string, href: string) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline">
      {text}
    </a>
  ) : (
    text
  );

function Education({ section, education }: { section: Section; education: Content["education"] }) {
  if (!education.length) return null;
  return (
    <section id="education" className="wrap space-y-10 py-20 lg:py-24">
      <Intro section={section} />
      <Voyage
        stops={education.map((item, i) => ({
          key: `${i}-${item.school}`,
          picture: item.logo && <Image src={mediaUrl(item.logo.key)} alt="" width={112} height={112} className="size-full rounded-full object-cover" />,
          title: linked(item.school, item.href),
          detail: item.degree,
          years: [item.start, item.end].filter(Boolean).join(" - "),
        }))}
      />
    </section>
  );
}

// A list stays off the page, heading and all, until the admin has something in it.
function Services({ section, services }: { section: Section; services: Content["services"] }) {
  if (!services.length) return null;
  return (
    <section id="services" className="wrap space-y-10 py-20 lg:py-24">
      <Intro section={section} />
      <ul className="cargo grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map((service, i) => (
          <ServiceCard key={`${i}-${service.title}`} {...service} />
        ))}
      </ul>
    </section>
  );
}

function Experience({ section, content }: { section: Section; content: Content }) {
  const jobs = content.experience;
  if (!jobs.length) return null;
  const widths = spans(jobs);
  return (
    <section id="experience" className="wrap space-y-10 py-20 lg:py-24">
      <Intro section={section} />
      <ul className="jobs cargo grid gap-5">
        {jobs.map((job, i) => (
          <JobCard key={i} job={job} icons={content.skillIcons} span={widths[i]} />
        ))}
      </ul>
    </section>
  );
}

function Certifications({ section, certifications }: { section: Section; certifications: Content["certifications"] }) {
  if (!certifications.length) return null;
  const issuers = Array.from(new Set(certifications.map((item) => item.issuer)));
  return (
    <section id="certifications" className="wrap space-y-10 py-20 lg:py-24">
      <Intro section={section} />
      <ul className="cargo grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {certifications.map((item, i) => (
          // One issuer, one paint.
          <CertCard key={`${i}-${item.title}`} item={item} index={i} paint={[1, 0, 2][issuers.indexOf(item.issuer) % 3]} />
        ))}
      </ul>
    </section>
  );
}

function Skills({ section, content }: { section: Section; content: Content }) {
  if (!content.skills.length) return null;
  // The docket points at the project list, so without one on the page every skill is stowed.
  const listed = content.sections.some((s) => s.key === "projects" && s.visible);
  const projects = listed ? content.projects : [];
  const technologies = projects.map((p) => new Set(p.technologies.map((t) => t.toLowerCase())));
  // Groups sail in the order their first skill has in the admin; without groups there is one barge.
  const fleet = new Map<string, Barge>();
  for (const name of content.skills) {
    // Own keys only: a skill may be called "constructor".
    const group = Object.hasOwn(content.skillGroups, name) ? content.skillGroups[name].trim() : "";
    // "Cloud" and "cloud" are one barge.
    const barge = fleet.get(group.toLowerCase()) ?? { name: group, deck: [], hull: [] };
    fleet.set(group.toLowerCase(), barge);
    const used = technologies.flatMap((set, i) => (set.has(name.toLowerCase()) ? [i] : []));
    if (used.length) barge.deck.push({ name, projects: used });
    else barge.hull.push(name);
  }
  const barges = Array.from(fleet.values());
  for (const barge of barges) barge.deck.sort((a, b) => b.projects.length - a.projects.length);
  return (
    <section id="skills" className="wrap space-y-6 py-20 lg:py-24">
      <Heading heading={section.heading} intro={section.intro} />
      {section.body && <Markdown className="prose max-w-[65ch]">{section.body}</Markdown>}
      <SkillFleet fleet={barges} icons={content.skillIcons} projects={projects.map(({ title, dates, href }) => ({ title, dates, href }))} />
    </section>
  );
}

function Projects({ section, projects }: { section: Section; projects: Content["projects"] }) {
  if (!projects.length) return null;
  return (
    <section id="projects" className="wrap space-y-8 py-20 lg:py-24">
      <div className="space-y-4">
        <Heading heading={section.heading} intro={section.intro} />
        <Markdown className="prose max-w-[60ch] text-lg text-muted-foreground">{section.body}</Markdown>
      </div>
      <ProjectList
        chips={shared(projects)}
        items={projects.map((project, i) => ({
          key: `${i}-${project.title}`,
          technologies: project.technologies.map((t) => t.toLowerCase()),
          card: <ProjectCard project={project} />,
        }))}
      />
    </section>
  );
}

/** The last port: open water. */
function Contact({ section, content }: { section: Section; content: Content }) {
  return (
    <section id="contact" className="on-sea relative mt-16 bg-background pb-24 pt-20 text-foreground">
      {/* A tug crosses the water as the visitor arrives. */}
      <svg className="tug" viewBox="0 0 64 36" aria-hidden>
        <path d="M2 20h60l-8 14H10Z" className="fill-accent" />
        <path d="M18 8h20v12H18ZM42 2h7v18h-7Z" className="fill-muted-foreground" />
      </svg>
      <div className="absolute inset-x-0 bottom-full h-6 overflow-hidden" aria-hidden>
        <div className="wave h-6" />
      </div>
      <div className="wrap space-y-8">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
          {section.heading && <h2 className="mark display min-w-0 text-[clamp(2.75rem,1.2rem+6.5vw,6rem)]">{section.heading}</h2>}
          {section.intro && <span className="font-semibold opacity-80">{section.intro}</span>}
        </div>
        <Markdown className="max-w-[55ch] text-xl leading-relaxed [&_a]:font-bold [&_a]:underline [&_a]:underline-offset-4">{section.body}</Markdown>
        {content.profile.email && <CopyEmail email={content.profile.email} />}
        <ul className="flex flex-wrap gap-3">
          {content.socials.map((social) => (
            <li key={social.name}>
              <a href={social.url} target={social.url.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer" className="btn btn-line">
                <Icon name={social.icon} className="size-4" />
                {social.name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function render(section: Section, content: Content) {
  switch (section.key) {
    case "hero":
      return <Hero section={section} content={content} />;
    case "about":
      return <Manifest section={section} content={content} />;
    case "services":
      return <Services section={section} services={content.services} />;
    case "experience":
      return <Experience section={section} content={content} />;
    case "certifications":
      return <Certifications section={section} certifications={content.certifications} />;
    case "education":
      return <Education section={section} education={content.education} />;
    case "skills":
      return <Skills section={section} content={content} />;
    case "projects":
      return <Projects section={section} projects={content.projects} />;
    case "contact":
      return <Contact section={section} content={content} />;
    default:
      return null;
  }
}

export async function generateMetadata() {
  return pageMeta(await getContent(), { path: "" });
}

export default async function Page() {
  const content = await getContent();
  // A list with nothing in it draws nothing, so it gets no link either.
  // The mascot is a switch in the admin's sections, not a block of the page.
  const mascot = content.sections.find((s) => s.key === "mascot" && s.visible);
  const sections = content.sections.filter(({ key, visible }) => {
    const list = content[key as keyof Content];
    return key !== "mascot" && visible && !(Array.isArray(list) && !list.length);
  });
  // The bar lists what follows the hero, in the admin's own words.
  const links = sections.filter((s) => s.key !== "hero" && (s.intro || s.heading)).map((s) => ({ key: s.key, label: s.intro || s.heading }));
  return (
    <main className="min-h-[100dvh]">
      {sections.map((section, i) => (
        <Fragment key={section.key}>
          {render(section, content)}
          {i === 0 && links.length > 1 && <SectionBar links={links} />}
          {i === 0 && mascot && <Mascot name={mascot.heading} />}
        </Fragment>
      ))}
    </main>
  );
}
