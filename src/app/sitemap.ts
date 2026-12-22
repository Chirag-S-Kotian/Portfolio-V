import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// Only routes that exist. /blog is left out: posts have no page yet.
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/projects", "/resume"].map((path) => ({ url: `${SITE_URL}${path}` }));
}
