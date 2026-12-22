import BlurFade from "@/components/magicui/blur-fade";
import BlurFadeText from "@/components/magicui/blur-fade-text";
import { Icon } from "@/components/icon";
import { ProjectCard } from "@/components/project-card";
import { ResumeCard } from "@/components/resume-card";
import { SkillIcon } from "@/components/skill-icon";
import { Badge } from "@/components/ui/badge";
import { Content, getContent, mediaUrl } from "@/lib/content";
import Image from "next/image";
import Markdown from "react-markdown";

const BLUR_FADE_DELAY = 0.04;
type Section = Content["sections"][number];

function Hero({ section, profile }: { section: Section; profile: Content["profile"] }) {
  return (
    <section id="hero">
      <div className="mx-auto w-full max-w-2xl space-y-8">
        <div className="gap-2 flex justify-between">
          <div className="flex-col flex flex-1 space-y-1.5">
            <BlurFadeText
              delay={BLUR_FADE_DELAY}
              className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none"
              text={section.heading}
            />
            <BlurFadeText className="max-w-[600px] md:text-xl" delay={BLUR_FADE_DELAY} text={section.body} />
          </div>
          {profile.avatar && (
            <BlurFade delay={BLUR_FADE_DELAY}>
              <Image
                src={mediaUrl(profile.avatar.key)}
                alt={profile.name}
                width={112}
                height={112}
                priority
                className="size-28 shrink-0 rounded-full border bg-muted object-cover"
              />
            </BlurFade>
          )}
        </div>
      </div>
    </section>
  );
}

function SectionTitle({ section }: { section: Section }) {
  return <h2 className="text-xl font-bold">{section.heading}</h2>;
}

/** The centred heading used above projects and contact. */
function Banner({ section, children }: { section: Section; children?: React.ReactNode }) {
  return (
    <div className="space-y-3 text-center">
      {section.intro && (
        <div className="inline-block rounded-lg bg-foreground text-background px-3 py-1 text-sm">
          {section.intro}
        </div>
      )}
      <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl">{section.heading}</h2>
      {children}
    </div>
  );
}

const bannerText = "mx-auto max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed";

function render(section: Section, content: Content) {
  switch (section.key) {
    case "hero":
      return <Hero section={section} profile={content.profile} />;
    case "about":
      return (
        <section id="about">
          <BlurFade delay={BLUR_FADE_DELAY * 3}>
            <SectionTitle section={section} />
          </BlurFade>
          <BlurFade delay={BLUR_FADE_DELAY * 4}>
            <Markdown className="prose max-w-full text-pretty font-sans text-sm text-muted-foreground dark:prose-invert">
              {section.body || content.profile.summary}
            </Markdown>
          </BlurFade>
        </section>
      );
    case "education":
      return (
        <section id="education">
          <div className="flex min-h-0 flex-col gap-y-3">
            <SectionTitle section={section} />
            {content.education.map((item, id) => (
              <BlurFade key={item.school} delay={BLUR_FADE_DELAY * 8 + id * 0.05}>
                <ResumeCard
                  href={item.href}
                  logoUrl={item.logo ? mediaUrl(item.logo.key) : ""}
                  altText={item.school}
                  title={item.school}
                  subtitle={item.degree}
                  period={`${item.start} - ${item.end}`}
                />
              </BlurFade>
            ))}
          </div>
        </section>
      );
    case "skills":
      return (
        <section id="skills">
          <div className="flex min-h-0 flex-col gap-y-3">
            <SectionTitle section={section} />
            <div className="flex flex-wrap gap-1">
              {content.skills.map((skill, id) => (
                <BlurFade key={skill} delay={BLUR_FADE_DELAY * 10 + id * 0.05}>
                  <Badge>
                    {content.skillIcons[skill] && <SkillIcon src={content.skillIcons[skill]} />}
                    {skill}
                  </Badge>
                </BlurFade>
              ))}
            </div>
          </div>
        </section>
      );
    case "projects":
      return (
        <section id="projects">
          <div className="space-y-12 w-full py-12">
            <Banner section={section}>
              <p className={bannerText}>{section.body}</p>
            </Banner>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 max-w-[800px] mx-auto">
              {content.projects.map((project, id) => (
                <BlurFade key={`${id}-${project.title}`} delay={BLUR_FADE_DELAY * 12 + id * 0.05}>
                  <ProjectCard
                    href={project.href}
                    title={project.title}
                    description={project.description}
                    dates={project.dates}
                    tags={project.technologies}
                    image={project.image ? mediaUrl(project.image.key) : undefined}
                    video={project.video ? mediaUrl(project.video.key) : undefined}
                    poster={project.video?.posterKey ? mediaUrl(project.video.posterKey) : undefined}
                    links={project.links.map((link) => ({
                      ...link,
                      icon: <Icon name={link.type === "Source" ? "github" : "globe"} className="size-3" />,
                    }))}
                  />
                </BlurFade>
              ))}
            </div>
          </div>
        </section>
      );
    case "contact":
      return (
        <section id="contact">
          <div className="grid items-center justify-center gap-4 px-4 md:px-6 w-full py-12">
            <Banner section={section}>
              <Markdown className={`${bannerText} [&_a]:text-blue-700 dark:[&_a]:text-blue-400 [&_a]:underline`}>{section.body}</Markdown>
            </Banner>
          </div>
        </section>
      );
    default:
      return null;
  }
}

export default async function Page() {
  const content = await getContent();
  return (
    <main className="flex flex-col min-h-[100dvh] space-y-10">
      {content.sections
        .filter((section) => section.visible)
        .map((section) => (
          <div key={section.key}>{render(section, content)}</div>
        ))}
    </main>
  );
}
