import type { Metadata, Viewport } from "next";
import { EB_Garamond, IM_Fell_English_SC } from "next/font/google";
import { profile } from "@/lib/content";
import "./globals.css";

const fell = IM_Fell_English_SC({ weight: "400", subsets: ["latin"], variable: "--font-fell" });
const garamond = EB_Garamond({ subsets: ["latin"], variable: "--font-garamond" });

export const metadata: Metadata = {
  title: { default: `${profile.name} | ${profile.role}`, template: `%s | ${profile.name}` },
  description: `${profile.name}, ${profile.role.toLowerCase()} in ${profile.location}. ${profile.intro}`,
};

export const viewport: Viewport = { themeColor: "#050b09" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${fell.variable} ${garamond.variable} antialiased`}>{children}</body>
    </html>
  );
}
