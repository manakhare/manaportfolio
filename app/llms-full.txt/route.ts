import { llmsFull } from "@/lib/llms";

// Prerendered at build time: the whole profile and every case study as Markdown.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsFull(), { headers: { "Content-Type": "text/markdown; charset=utf-8" } });
}
