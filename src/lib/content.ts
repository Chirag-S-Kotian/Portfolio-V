// Everything the site shows comes from the admin's public document.
import { cache } from "react";
import { z } from "zod";
import snapshot from "@/data/content.snapshot.json";
import { schema } from "@/lib/content-schema";

export type Content = z.infer<typeof schema>;
export type Media = Content["profile"]["avatar"];

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value.replace(/\/$/, "");
}

/** The account behind the GitHub link, if any; the projects page lists its repositories. */
export function githubUser(socials: Content["socials"]) {
  const url = socials.find((s) => s.icon === "github" && s.url.startsWith("https://"))?.url;
  // The first part of the path: links often carry a tab or a trailing page.
  return url && URL.canParse(url) ? new URL(url).pathname.split("/").filter(Boolean)[0] : undefined;
}

export const mediaUrl = (key: string) => `${required("MEDIA_BASE_URL")}/${key}`;

export async function fetchContent(options: RequestInit): Promise<Content> {
  const response = await fetch(required("CONTENT_API_URL"), {
    ...options,
    signal: options.signal ?? AbortSignal.timeout(8000),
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
export const getContent = cache(async (): Promise<Content> => {
  // A missing setting is a mistake to report, not an outage to paper over with the snapshot.
  required("CONTENT_API_URL");
  try {
    return await fetchContent({ next: { tags: ["content"], revalidate: 300 } });
  } catch (error) {
    const unreadable = error instanceof z.ZodError || error instanceof SyntaxError;
    if (unreadable || process.env.NEXT_PHASE !== "phase-production-build") throw error;
    console.warn(`Building from the committed snapshot: ${error}`);
    return schema.parse(snapshot);
  }
});
