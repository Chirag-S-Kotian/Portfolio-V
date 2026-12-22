import Resume from "@/components/resume";
import { getContent, mediaUrl } from "@/lib/content";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

export async function generateMetadata(): Promise<Metadata> {
  const page = (await getContent()).pages.find((p) => p.key === "resume");
  return { title: page?.title || undefined };
}

export default async function ResumePage() {
  const { profile, pages } = await getContent();
  if (!profile.resume) notFound();
  const page = pages.find((p) => p.key === "resume");
  return (
    <Resume
      isDarkMode={true}
      fileUrl={mediaUrl(profile.resume.key)}
      heading={page?.title ?? ""}
      subtitle={[profile.name, page?.description].filter(Boolean).join(" - ")}
    />
  );
}
