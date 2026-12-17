import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Inter } from "next/font/google";
import { profile, site } from "@/lib/content";
import "./globals.css";

// Big, bold serif for the name and headings; clean sans for reading; a
// handwritten face for the notes scribbled in the margins.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", axes: ["opsz", "SOFT"], display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${profile.name} | ${profile.role}`, template: `%s | ${profile.name}` },
  description: profile.summary,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: site.url }],
  creator: profile.name,
  keywords: ["Mana Khare", "creative developer", "product engineer", "frontend engineer", "full-stack developer", "Bengaluru", "portfolio", "Three.js", "React", "Next.js"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: profile.name, locale: site.locale, url: "/", title: `${profile.name} | ${profile.role}`, description: profile.summary },
  twitter: { card: "summary_large_image", title: `${profile.name} | ${profile.role}`, description: profile.summary },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = { themeColor: "#e9d3a8", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-intro is set by an inline script before first paint (see the book layout).
    <html lang="en" suppressHydrationWarning>
      <body className={`${fraunces.variable} ${inter.variable} ${caveat.variable} antialiased`}>{children}</body>
    </html>
  );
}
