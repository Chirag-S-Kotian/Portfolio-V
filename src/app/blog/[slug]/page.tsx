import "../../blog.css";
import { getBlogPosts } from "@/data/blog";
import { getContent } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type Props = { params: Promise<{ slug: string }> };

async function find(params: Props["params"]) {
  const { slug } = await params;
  return (await getBlogPosts()).find((post) => post.slug === slug);
}

export async function generateStaticParams() {
  return (await getBlogPosts()).map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await find(params);
  if (!post) return {};
  return pageMeta(await getContent(), { title: post.metadata.title, description: post.metadata.summary, path: `/blog/${post.slug}` });
}

export default async function PostPage({ params }: Props) {
  const post = await find(params);
  if (!post) notFound();
  return (
    <main className="wrap max-w-3xl py-12 lg:py-16">
    <article>
      <h1 className="display text-4xl">{post.metadata.title}</h1>
      <p className="mb-8 mt-2 text-sm text-muted-foreground">{post.metadata.publishedAt}</p>
      {/* Built from this repository's own Markdown files; raw HTML in them is dropped. */}
      {/* nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml */}
      <div className="prose" dangerouslySetInnerHTML={{ __html: post.source }} />
    </article>
    </main>
  );
}
