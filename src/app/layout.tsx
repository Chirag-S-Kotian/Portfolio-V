import { Nav } from "@/components/site/nav";
import { Content, getContent, mediaUrl } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { ArrowUp } from "lucide-react";
import type { Metadata, Viewport } from "next";
import { ThemeProvider } from "next-themes";
import { Archivo } from "next/font/google";
import "./globals.css";

// One variable file; the width axis gives headings their container lettering.
const fontSans = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-sans" });

// Addresses, titles and previews are per page: see lib/seo.
export async function generateMetadata(): Promise<Metadata> {
  const { settings, profile } = await getContent();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: settings.title, template: `%s | ${profile.name}` },
    description: settings.description,
    keywords: settings.keywords,
    authors: [{ name: profile.name, url: SITE_URL }],
    creator: profile.name,
    publisher: profile.name,
    formatDetection: { email: false, address: false, telephone: false },
  };
}

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: (await getContent()).settings.themeColor, viewportFit: "cover" };
}

function jsonLd({ profile, socials, skills, education, settings, experience, certifications }: Content) {
  const current = experience.filter((job) => job.dates.endsWith("Present"));
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    image: profile.avatar ? mediaUrl(profile.avatar.key) : undefined,
    description: settings.description,
    address: { "@type": "PostalAddress", addressLocality: profile.location },
    email: profile.email || undefined,
    jobTitle: profile.role || undefined,
    sameAs: socials.map((s) => s.url).filter((u) => u.startsWith("https://")),
    mainEntityOfPage: { "@type": "ProfilePage", "@id": SITE_URL, isPartOf: { "@type": "WebSite", url: SITE_URL, name: settings.title } },
    worksFor: current.length ? current.map((job) => ({ "@type": "Organization", name: job.company, url: job.href || undefined })) : undefined,
    hasCredential: certifications.length
      ? certifications.map((item) => ({
          "@type": "EducationalOccupationalCredential",
          name: item.title,
          recognizedBy: { "@type": "Organization", name: item.issuer },
          url: item.href || undefined,
        }))
      : undefined,
    knowsAbout: skills,
    alumniOf: education.map((e) => ({ "@type": "EducationalOrganization", name: e.school })),
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const content = await getContent();
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(content)).replace(/</g, "\\u003c") }}
        />
      </head>
      <body className={`${fontSans.variable} min-h-screen pb-[calc(4rem+env(safe-area-inset-bottom))] font-sans antialiased md:pb-0 md:pt-16`}>
        <a href="#content" className="skip btn bg-primary text-primary-foreground">
          Skip to content
        </a>
        <ThemeProvider attribute="class" defaultTheme="light">
          <Nav nav={content.nav} socials={content.socials.filter((s) => s.navbar)} profile={content.profile} />
          <div id="content">{children}</div>
          {/* "#top" scrolls to the top on its own: no script needed. */}
          <a href="#top" className="to-top" aria-label="Back to top" title="Back to top">
            <ArrowUp className="size-5" aria-hidden />
          </a>
          <SpeedInsights />
          <Analytics />
        </ThemeProvider>
      </body>
    </html>
  );
}
