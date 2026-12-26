import type { Metadata, Viewport } from "next";
import { profile, services, site } from "@/lib/content";
import { fontVariables } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `${profile.name} | %s` },
  description: profile.summary,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: site.url }],
  creator: profile.name,
  keywords: [profile.name, profile.role, ...services.map((s) => s.role), "Web developer in Bengaluru", "React developer", "Next.js developer"],
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: profile.name, locale: site.locale, url: "/", title: site.title, description: profile.summary },
  twitter: { card: "summary_large_image", title: site.title, description: profile.summary },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1 } },
};

export const viewport: Viewport = { themeColor: "#e9d3a8", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // data-intro is set by an inline script before first paint (see the book layout).
    <html lang="en" suppressHydrationWarning>
      <body className={`${fontVariables} antialiased`}>{children}</body>
    </html>
  );
}
