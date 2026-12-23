import { createHash, timingSafeEqual } from "node:crypto";
import { revalidateTag } from "next/cache";
import { fetchContent } from "@/lib/content";

const digest = (value: string) => createHash("sha256").update(value).digest();

export async function POST(request: Request): Promise<Response> {
  const secret = process.env.REVALIDATE_SECRET;
  const given = request.headers.get("authorization") ?? "";
  if (!secret || !timingSafeEqual(digest(given), digest(`Bearer ${secret}`))) {
    return new Response("unauthorized", { status: 401 });
  }
  try {
    // Prove the new document is readable before dropping the cached one.
    // Shorter than the admin's wait, so it hears a real answer.
    await fetchContent({ cache: "no-store", signal: AbortSignal.timeout(3000) });
  } catch (error) {
    console.error("revalidate:", error);
    return new Response("content unavailable", { status: 502 });
  }
  // Expire at once: the admin has just saved.
  revalidateTag("content", { expire: 0 });
  return Response.json({ revalidated: true });
}
