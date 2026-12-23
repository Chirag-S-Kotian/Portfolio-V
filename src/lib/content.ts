// Everything the site shows comes from the admin's public document.
import { z } from "zod";
import snapshot from "@/data/content.snapshot.json";

// Same allowlist as the admin: https, mailto, site paths and fragments.
const url = z.string().regex(/^$|^(https:\/\/|mailto:|#|\/(?!\/))[^\s\\]*$/);
const media = z
  .object({
    key: z.string().regex(/^[0-9a-f]{64}\.(jpg|png|webp|avif|mp4|pdf)$/),
    contentType: z.string(),
    width: z.number().nullable(),
    height: z.number().nullable(),
    posterKey: z.string().nullable(),
  })
  .nullable();

const schema = z.object({
  version: z.literal(1),
  settings: z.object({
    title: z.string(),
    shortName: z.string(),
    description: z.string(),
    keywords: z.array(z.string()),
    themeColor: z.string(),
    shareImage: media,
  }),
  profile: z.object({
    name: z.string(),
    initials: z.string(),
    location: z.string(),
    locationLink: url,
    description: z.string(),
    summary: z.string(),
    email: z.string(),
    tel: z.string(),
    avatar: media,
    resume: media,
  }),
  skills: z.array(z.string()),
  // Skill name to a linked picture; only skills that have one.
  // Only the scheme is checked: an odd link shows no picture, it must not reject all the content.
  skillIcons: z.record(z.string(), z.string().startsWith("https://")).default({}),
  education: z.array(
    z.object({ school: z.string(), degree: z.string(), href: url, logo: media, start: z.string(), end: z.string() })
  ),
  projects: z.array(
    z.object({
      title: z.string(),
      href: url,
      dates: z.string(),
      description: z.string(),
      technologies: z.array(z.string()),
      links: z.array(z.object({ type: z.string(), href: url })),
      image: media,
      video: media,
    })
  ),
  socials: z.array(z.object({ name: z.string(), url, icon: z.string(), navbar: z.boolean() })),
  sections: z.array(
    z.object({ key: z.string(), heading: z.string(), intro: z.string(), body: z.string(), visible: z.boolean() })
  ),
  nav: z.array(z.object({ label: z.string(), href: url, icon: z.string() })),
  pages: z.array(z.object({ key: z.string(), title: z.string(), description: z.string() })),
});

export type Content = z.infer<typeof schema>;
export type Media = Content["profile"]["avatar"];

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value.replace(/\/$/, "");
}

export const mediaUrl = (key: string) => `${required("MEDIA_BASE_URL")}/${key}`;

export async function fetchContent(options: RequestInit): Promise<Content> {
  const response = await fetch(required("CONTENT_API_URL"), {
    ...options,
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error(`content API answered ${response.status}`);
  return schema.parse(await response.json());
}

/**
 * At runtime a failure throws, so Next keeps serving the last good page. Only a build falls back,
 * and only when the API cannot be reached: content the site cannot read fails the build, or an old
 * snapshot would ship in its place with every check green.
 * Caching the snapshot at runtime would replace newer content with older.
 */
export async function getContent(): Promise<Content> {
  try {
    return await fetchContent({ next: { tags: ["content"], revalidate: 300 } });
  } catch (error) {
    const unreadable = error instanceof z.ZodError || error instanceof SyntaxError;
    if (unreadable || process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn(`Building from the committed snapshot: ${error}`);
    return schema.parse(snapshot);
  }
}
