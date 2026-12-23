import { getBlogPosts } from "@/data/blog";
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
  return { title: post?.metadata.title, description: post?.metadata.summary };
}

export default async function PostPage({ params }: Props) {
  const post = await find(params);
  if (!post) notFound();
  return (
    <article>
      <h1 className="font-medium text-2xl tracking-tighter">{post.metadata.title}</h1>
      <p className="mb-8 text-xs text-muted-foreground">{post.metadata.publishedAt}</p>
      {/* Built from this repository's own Markdown files; raw HTML in them is dropped. */}
      {/* nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml */}
      <div className="prose dark:prose-invert" dangerouslySetInnerHTML={{ __html: post.source }} />
    </article>
  );
}
