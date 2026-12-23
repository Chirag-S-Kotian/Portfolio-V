import { RepoList, type Repo } from "@/components/repo-list";
import { getContent, githubUser } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const page = content.pages.find((p) => p.key === "projects");
  return pageMeta(content, {
    title: page?.title || content.nav.find((item) => item.href === "/projects")?.label,
    description: page?.description,
    path: "/projects",
  });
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
    // Only what the list shows is sent to the browser.
    return ((await response.json()) as Repo[]).map(
      ({ id, name, language, stargazers_count, forks_count, description, html_url }) => ({ id, name, language, stargazers_count, forks_count, description, html_url })
    );
  } catch (error) {
    console.warn(`No repositories: ${error}`);
    return null;
  }
}

export default async function ProjectsPage() {
  const { socials, pages } = await getContent();
  const username = githubUser(socials);
  if (!username) notFound();
  const heading = pages.find((p) => p.key === "projects")?.title ?? "";
  const repos = await repositories(username);
  return (
    <main className="wrap space-y-8 py-12 lg:py-16">
      <h1 className="title">{heading || `GitHub repositories for ${username}`}</h1>
      {repos ? (
        <RepoList repos={repos} />
      ) : (
        <a className="btn btn-line" href={`https://github.com/${encodeURIComponent(username)}`}>
          See them on GitHub
        </a>
      )}
    </main>
  );
}
