import { ResumeFrame } from "@/components/resume";
import { getContent, mediaUrl } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getContent();
  const page = content.pages.find((p) => p.key === "resume");
  return pageMeta(content, {
    title: page?.title || content.nav.find((item) => item.href === "/resume")?.label,
    description: page?.description,
    path: "/resume",
  });
}

export default async function ResumePage() {
  const { profile, pages, nav } = await getContent();
  if (!profile.resume) notFound();
  const page = pages.find((p) => p.key === "resume");
  const file = mediaUrl(profile.resume.key);
  return (
    <main className="wrap max-w-4xl space-y-8 py-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1 className="title">{page?.title || nav.find((item) => item.href === "/resume")?.label || profile.name}</h1>
          <p className="text-muted-foreground">{[profile.name, page?.description].filter(Boolean).join(" - ")}</p>
        </div>
        {/* The file is on another origin, where `download` is ignored: keep this page open. */}
        <a href={file} download target="_blank" rel="noopener" className="btn bg-primary text-primary-foreground">
          <Download className="size-4" />
          Download Resume
        </a>
      </div>
      <div className="box paint-1 hoist-in p-2.5">
        {/* A fresh URL: browsers hold for a year the first copy, which forbade framing. */}
        <ResumeFrame src={`${file}?view`} />
      </div>
    </main>
  );
}
