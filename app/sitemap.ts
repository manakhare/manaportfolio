import type { MetadataRoute } from "next";
import { projects } from "@/lib/content";
import { absolute } from "@/lib/seo";
import { liveSpreads } from "@/lib/spreads";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    ...liveSpreads.map((s) => ({ url: absolute(s.path), lastModified: now, changeFrequency: "monthly" as const, priority: s.path === "/" ? 1 : 0.8 })),
    { url: absolute("/shortcut"), lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    ...projects.map((p) => ({ url: absolute(`/case-studies/${p.slug}`), lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
