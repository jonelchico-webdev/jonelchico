import type { Metadata, Viewport } from "next";
import { preload } from "react-dom";
import { SiteFooter } from "./components/SiteFooter";
import { SiteHeader } from "./components/SiteHeader";
import { StartVitals } from "./components/StartVitals";
import { site } from "./data/site";
import "./globals.css";

const shareImage = { url: "/share/home.jpg", width: 1200, height: 630, alt: site.title };

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: site.title,
    description: site.description,
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: [shareImage],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e4eaf1" },
    { media: "(prefers-color-scheme: dark)", color: "#101d38" },
  ],
};

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  description: site.description,
  url: site.url,
  email: `mailto:${site.email}`,
  sameAs: [site.linkedin, site.github],
  knowsAbout: ["React", "TypeScript", "Next.js", "NestJS", "PostgreSQL", "Prisma", "OpenTelemetry"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Otherwise the browser only finds out about the font once it has read the stylesheet.
  preload("/fonts/plain-sans.woff2", { as: "font", type: "font/woff2", crossOrigin: "anonymous" });

  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body className="flex min-h-svh flex-col">
        <a href="#content" className="btn btn-solid fixed top-2 left-2 z-[60] -translate-y-20 opacity-0 focus:translate-y-0 focus:opacity-100">
          Skip to content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        <StartVitals />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person) }} />
      </body>
    </html>
  );
}
