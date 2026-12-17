import { llmsSummary } from "@/lib/llms";

// Prerendered at build time: a plain-Markdown map of the site for LLMs.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsSummary(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
