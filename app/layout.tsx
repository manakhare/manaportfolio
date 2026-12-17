import type { Metadata, Viewport } from "next";
import { EB_Garamond, IM_Fell_English, IM_Fell_English_SC, Uncial_Antiqua } from "next/font/google";
import { profile } from "@/lib/content";
import "./globals.css";

const fell = IM_Fell_English_SC({ weight: "400", subsets: ["latin"], variable: "--font-fell" });
const garamond = EB_Garamond({ subsets: ["latin"], variable: "--font-garamond" });
// Old, carved lettering for words written on the hollow's wall.
const uncial = Uncial_Antiqua({ weight: "400", subsets: ["latin"], variable: "--font-uncial" });
const fellText = IM_Fell_English({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--font-fell-text" });

export const metadata: Metadata = {
  title: { default: `${profile.name} | ${profile.role}`, template: `%s | ${profile.name}` },
  description: `${profile.name}, ${profile.role.toLowerCase()} in ${profile.location}. ${profile.intro}`,
};

export const viewport: Viewport = { themeColor: "#050b09" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={`${fell.variable} ${garamond.variable} ${uncial.variable} ${fellText.variable} antialiased`}>{children}</body>
    </html>
  );
}
