import { Icon } from "@/components/icon";
import { ProjectVideo } from "@/components/project-video";
import { Content, mediaUrl } from "@/lib/content";
import Image from "next/image";
import Markdown from "react-markdown";

const TAGS = 6;
const tag = "rounded-sm bg-muted px-2 py-1 text-[0.8125rem] font-semibold";

/** A project is a container: its media sits behind two doors in the container's paint. */
export function ProjectCard({ project }: { project: Content["projects"][number] }) {
  const { title, href, dates, description, technologies, links, image, video } = project;
  const first = technologies.slice(0, TAGS);
  const rest = technologies.slice(TAGS);

  return (
    <article className="box paint-1 h-full p-1.5">
      <div className="flex h-full flex-col overflow-hidden rounded-sm bg-card text-card-foreground group-data-[lead]:lg:grid group-data-[lead]:lg:grid-cols-[1.15fr_1fr]">
        {(video || image) && (
          <div data-doors className="paint-1 relative self-start overflow-hidden group-data-[lead]:lg:self-center" style={{ width: "100%" }}>
            {video ? (
              <ProjectVideo
                src={mediaUrl(video.key)}
                poster={video.posterKey ? mediaUrl(video.posterKey) : undefined}
                title={title}
              />
            ) : (
              <a href={href || undefined} target="_blank" rel="noopener noreferrer" tabIndex={-1}>
                <Image
                  src={mediaUrl(image!.key)}
                  alt={title}
                  width={image!.width ?? 1024}
                  height={image!.height ?? 1024}
                  sizes="(min-width: 768px) 560px, 100vw"
                  className="h-auto w-full bg-muted"
                />
              </a>
            )}
            <span className="box door door-l" aria-hidden />
            <span className="box door door-r" aria-hidden />
          </div>
        )}
        <div className="flex flex-1 flex-col gap-4 p-5 sm:p-6 group-data-[lead]:lg:justify-center">
          <div className="space-y-1">
            <h3 className="display text-2xl group-data-[lead]:lg:text-3xl">
              {href ? (
                <a href={href} target="_blank" rel="noopener noreferrer" className="decoration-2 underline-offset-4 hover:underline">
                  {title}
                </a>
              ) : (
                title
              )}
            </h3>
            <p className="text-sm font-semibold text-muted-foreground">{dates}</p>
          </div>
          <Markdown className="prose prose-sm max-w-[65ch] text-pretty text-card-foreground">{description}</Markdown>
          {technologies.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {first.map((name) => (
                <span key={name} className={tag}>
                  {name}
                </span>
              ))}
              {rest.length > 0 && (
                <details className="more group/more open:w-full">
                  <summary className={`${tag} flex min-h-9 min-w-11 cursor-pointer list-none items-center justify-center border-2 border-dashed`}>
                    <span className="group-open/more:hidden">
                      +{rest.length}
                      <span className="sr-only"> more technologies</span>
                    </span>
                    <span className="hidden group-open/more:inline">Less</span>
                  </summary>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1.5">
                    {rest.map((name) => (
                      <span key={name} className={tag}>
                        {name}
                      </span>
                    ))}
                  </div>
                </details>
              )}
            </div>
          )}
          {links.length > 0 && (
            <div className="mt-auto flex flex-wrap gap-2 pt-1 group-data-[lead]:lg:mt-0">
              {links.map((link) => (
                <a key={`${link.type}-${link.href}`} href={link.href} target="_blank" rel="noopener noreferrer" className="btn btn-line">
                  <Icon name={link.type === "Source" ? "github" : "globe"} className="size-4" />
                  {link.type}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
