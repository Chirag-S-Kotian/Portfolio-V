// Everything the site shows comes from the admin's public document.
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
