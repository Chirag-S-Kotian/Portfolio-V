import { getBlogPosts } from "@/data/blog";
import { getContent, githubUser } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import type { MetadataRoute } from "next";

export const revalidate = 300;

// Only pages that have something on them.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { profile, socials } = await getContent();
  const posts = await getBlogPosts();
  const paths = [
    "",
    githubUser(socials) && "/projects",
    profile.resume && "/resume",
    posts.length > 0 && "/blog",
    ...posts.map((post) => `/blog/${post.slug}`),
  ];
  return paths.filter((path): path is string => typeof path === "string").map((path) => ({ url: `${SITE_URL}${path}` }));
}
