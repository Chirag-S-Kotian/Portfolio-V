import GitHub from "@/components/Github";
import { getContent } from "@/lib/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const page = (await getContent()).pages.find((p) => p.key === "projects");
  return { title: page?.title || undefined, description: page?.description || undefined };
}

export default async function ProjectsPage() {
  const { socials, pages } = await getContent();
  const username = socials.find((s) => s.icon === "github")?.url.split("/").filter(Boolean).pop();
  if (!username) notFound();
  return <GitHub username={username} heading={pages.find((p) => p.key === "projects")?.title ?? ""} />;
}
