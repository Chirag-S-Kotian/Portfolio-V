import { getContent } from "@/lib/content";
import Link from "next/link";

// A wrong address must still answer if the content cannot be reached.
const load = async () => {
  const content = await getContent().catch(() => null);
  return { content, page: content?.pages.find((p) => p.key === "not-found") };
};

export async function generateMetadata() {
  return { title: (await load()).page?.title || "Page not found" };
}

export default async function NotFound() {
  const { content, page } = await load();
  const home = content?.nav.find((item) => item.href === "/");
  return (
    <main className="wrap space-y-6 py-32 text-center">
      <h1 className="title">{page?.title || "Page not found"}</h1>
      {page?.description && <p className="text-muted-foreground">{page.description}</p>}
      <Link href="/" className="btn bg-primary text-primary-foreground">
        {home?.label || "Home"}
      </Link>
    </main>
  );
}
