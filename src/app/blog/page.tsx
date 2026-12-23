import { getBlogPosts } from "@/data/blog";
import { getContent } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import Link from "next/link";

// Not offered to search engines until there is something to read.
export async function generateMetadata() {
  const content = await getContent();
  const page = content.pages.find((p) => p.key === "blog");
  const index = (await getBlogPosts()).length > 0;
  return pageMeta(content, { title: page?.title, description: page?.description, path: "/blog", index });
}

export default async function BlogPage() {
  const posts = await getBlogPosts();
  const page = (await getContent()).pages.find((p) => p.key === "blog");

  return (
    <main className="wrap max-w-3xl space-y-8 py-12 lg:py-16">
      <h1 className="title">{page?.title}</h1>
      {posts.length === 0 && <p className="text-muted-foreground">No posts yet.</p>}
      <ul className="space-y-3">
        {posts
          .sort((a, b) => (new Date(a.metadata.publishedAt) > new Date(b.metadata.publishedAt) ? -1 : 1))
          .map((post) => (
            <li key={post.slug}>
              <Link href={`/blog/${post.slug}`} className="block rounded border-2 bg-card p-5 hover:border-foreground">
                <p className="text-lg font-bold">{post.metadata.title}</p>
                <p className="text-sm text-muted-foreground">{post.metadata.publishedAt}</p>
              </Link>
            </li>
          ))}
      </ul>
    </main>
  );
}
