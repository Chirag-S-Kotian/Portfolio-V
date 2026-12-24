import { getContent } from "@/lib/content";
import type { MetadataRoute } from "next";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { settings } = await getContent();
  return {
    name: settings.title,
    short_name: settings.shortName,
    description: settings.description,
    start_url: "/",
    display: "standalone",
    background_color: "#faf8f3",
    theme_color: settings.themeColor,
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
