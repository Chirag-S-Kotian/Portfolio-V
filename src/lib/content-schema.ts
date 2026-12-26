// The shape of the admin's public document. Imports nothing but zod: the admin's CI loads this
// file to check what it publishes.
import { z } from "zod";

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

export const schema = z.object({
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
    // Newer fields default to empty, so content from an older admin still reads.
    role: z.string().default(""),
    availability: z.string().default(""),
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
  // Skill name to the group it is listed under. An older admin sends none.
  skillGroups: z.record(z.string(), z.string()).default({}),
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
  services: z.array(z.object({ title: z.string(), description: z.string(), technologies: z.array(z.string()) })).default([]),
  experience: z
    .array(
      z.object({
        title: z.string(),
        company: z.string(),
        href: url,
        logo: media.default(null),
        kind: z.string().default(""),
        location: z.string(),
        dates: z.string(),
        description: z.string(),
        technologies: z.array(z.string()),
      })
    )
    .default([]),
  certifications: z.array(z.object({ title: z.string(), issuer: z.string(), issued: z.string(), href: url, image: media.default(null) })).default([]),
  socials: z.array(z.object({ name: z.string(), url, icon: z.string(), navbar: z.boolean() })),
  sections: z.array(
    z.object({ key: z.string(), heading: z.string(), intro: z.string(), body: z.string(), visible: z.boolean() })
  ),
  nav: z.array(z.object({ label: z.string(), href: url, icon: z.string() })),
  pages: z.array(z.object({ key: z.string(), title: z.string(), description: z.string() })),
});

