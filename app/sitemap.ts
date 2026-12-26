import type { MetadataRoute } from "next";
import { jobs, site } from "@/lib/content";
import { projects } from "@/lib/projects";
import { absolute } from "@/lib/seo";
import { liveSpreads } from "@/lib/spreads";

// lastModified is when the content changed, not when the site was built: search
// engines stop trusting a date that moves on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  const page = (path: string) => ({ url: absolute(path), lastModified: site.updated });
  return [
    ...liveSpreads.map((s) => page(s.path)),
    page("/hire"),
    page("/shortcut"),
    ...jobs.map((j) => page(`/journey/${j.slug}`)),
    ...projects.map((p) => ({
      ...page(`/case-studies/${p.slug}`),
      images: [...(p.shots ?? []), ...(p.screens ?? []).flatMap((g) => g.items.map((x) => x.shot))].map((s) => absolute(s.src)),
      ...(p.video
        ? {
            videos: [
              {
                title: `${p.title}: screen recording`,
                thumbnail_loc: absolute(p.video.poster),
                description: p.summary,
                content_loc: absolute(p.video.src),
                duration: p.video.seconds,
                publication_date: p.video.added,
              },
            ],
          }
        : {}),
    })),
  ];
}
