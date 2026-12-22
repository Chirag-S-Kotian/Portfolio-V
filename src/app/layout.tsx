import Navbar from "@/components/navbar";
import { ThemeProvider } from "@/components/theme-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Content, getContent, mediaUrl } from "@/lib/content";
import { SITE_URL } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import { Inter as FontSans } from "next/font/google";
import "./globals.css";

const fontSans = FontSans({ subsets: ["latin"], variable: "--font-sans" });

export async function generateMetadata(): Promise<Metadata> {
  const { settings, profile } = await getContent();
  const images = settings.shareImage ? [mediaUrl(settings.shareImage.key)] : undefined;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: settings.title, template: `%s | ${profile.name}` },
    description: settings.description,
    keywords: settings.keywords,
    authors: [{ name: profile.name, url: SITE_URL }],
    creator: profile.name,
    publisher: profile.name,
    formatDetection: { email: false, address: false, telephone: false },
    openGraph: {
      title: settings.title,
      description: settings.description,
      url: SITE_URL,
      siteName: settings.title,
      locale: "en_US",
      type: "website",
      images,
    },
    twitter: {
      card: images ? "summary_large_image" : "summary",
      title: settings.title,
      description: settings.description,
      images,
    },
    robots: { index: true, follow: true },
    alternates: { canonical: SITE_URL },
  };
}

export async function generateViewport(): Promise<Viewport> {
  return { themeColor: (await getContent()).settings.themeColor };
}

function jsonLd({ profile, socials, skills, education, settings }: Content) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    url: SITE_URL,
    image: profile.avatar ? mediaUrl(profile.avatar.key) : undefined,
    description: settings.description,
    address: { "@type": "PostalAddress", addressLocality: profile.location },
    email: profile.email || undefined,
    telephone: profile.tel || undefined,
    sameAs: [...socials.map((s) => s.url).filter((u) => u.startsWith("https://")), SITE_URL],
    knowsAbout: skills,
    alumniOf: education.map((e) => ({ "@type": "EducationalOrganization", name: e.school })),
  };
}

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const content = await getContent();
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(content)).replace(/</g, "\\u003c") }}
        />
      </head>
      <body
        className={cn(
          "min-h-screen bg-background font-sans antialiased max-w-2xl mx-auto py-12 sm:py-24 px-6",
          fontSans.variable
        )}
      >
        <ThemeProvider attribute="class" defaultTheme="light">
          <TooltipProvider delayDuration={0}>
            {children}
            <SpeedInsights />
            <Analytics />
            <Navbar nav={content.nav} socials={content.socials.filter((s) => s.navbar)} />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
