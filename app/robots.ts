import type { MetadataRoute } from "next";
import { absolute } from "@/lib/seo";

// Open to every crawler. AI and answer-engine crawlers are named explicitly so
// it's unambiguous that they're welcome to read and cite the site.
const aiCrawlers = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "Applebot-Extended", "CCBot"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/" }, ...aiCrawlers.map((userAgent) => ({ userAgent, allow: "/" }))],
    sitemap: absolute("/sitemap.xml"),
    host: absolute("/"),
  };
}
