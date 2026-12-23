import GitHub, { type Repo } from "@/components/Github";
import { getContent } from "@/lib/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const page = (await getContent()).pages.find((p) => p.key === "projects");
  return { title: page?.title || undefined, description: page?.description || undefined };
}

/**
 * On failure a link stands in for the list: a save in the admin re-renders this page, and an error
 * then would replace it. Next still serves an earlier good answer from its fetch cache.
 */
async function repositories(username: string): Promise<Repo[] | null> {
  try {
    const response = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100`,
      { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) },
    );
    if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(`No repositories: ${error}`);
    return null;
  }
}

export default async function ProjectsPage() {
  const { socials, pages } = await getContent();
  const username = socials.find((s) => s.icon === "github")?.url.split("/").filter(Boolean).pop();
  if (!username) notFound();
  const heading = pages.find((p) => p.key === "projects")?.title ?? "";
  return <GitHub username={username} heading={heading} repos={await repositories(username)} />;
}
