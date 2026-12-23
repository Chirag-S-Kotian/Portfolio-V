import { Content, mediaUrl } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import type { Metadata } from "next";

/**
 * Everything a page tells search engines and link previews. Next replaces nested objects rather
 * than merging them, so each page gets a complete set with its own address.
 */
export function pageMeta(
  { settings, profile }: Content,
  { title, description, path, index = true }: { title?: string; description?: string; path: string; index?: boolean }
): Metadata {
  const headline = title ? `${title} | ${profile.name}` : settings.title;
  const summary = description || settings.description;
  const url = `${SITE_URL}${path}`;
  const images = [settings.shareImage ? mediaUrl(settings.shareImage.key) : `${SITE_URL}/og.png`];
  return {
    title: title || { absolute: settings.title },
    description: summary,
    alternates: { canonical: url },
    robots: { index, follow: true },
    openGraph: { title: headline, description: summary, url, siteName: settings.title, locale: "en_US", type: "website", images },
    twitter: { card: "summary_large_image", title: headline, description: summary, images },
  };
}
