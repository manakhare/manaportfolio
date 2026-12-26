// The scrapbook's spreads, in book order. One registry drives routes, the
// sitemap, /llms.txt, the bookmark ribbons and the page turns.

export type SpreadId = "hello" | "process" | "work" | "journey" | "off-hours" | "contact";

export interface SpreadDef {
  id: SpreadId;
  path: string;
  title: string; // bookmark label
  seoTitle?: string; // for search results, where the bookmark label says too little
  description: string; // meta description and /llms.txt line
  live: boolean;
  ribbon: string; // bookmark tab colour
}

export const spreads: SpreadDef[] = [
  { id: "hello", path: "/", title: "Hello", description: "Who Mana Khare is and what she does.", live: true, ribbon: "#f2c6b8" },
  { id: "process", path: "/process", title: "How I work", seoTitle: "How I work: from first question to finished design", description: "How Mana takes one idea from the first question to a designed, specced product, shown through SmartCook.", live: true, ribbon: "#f6dc8f" },
  { id: "work", path: "/work", title: "Work", seoTitle: "Web, full-stack and AI projects", description: "Selected projects and case studies: product design, concept websites and full-stack builds.", live: true, ribbon: "#bcd3ec" },
  { id: "journey", path: "/journey", title: "Journey", seoTitle: "Experience and career", description: "Mana's education and career so far, from computer science in Bhopal to Lucio AI.", live: true, ribbon: "#c9dcb8" },
  { id: "off-hours", path: "/off-hours", title: "Off-hours", description: "Sea, sunsets and the small things Mana collects outside work.", live: true, ribbon: "#dccbe3" },
  { id: "contact", path: "/contact", title: "Say hi", seoTitle: "Contact and hire", description: "How to reach Mana Khare for a role or a freelance project: email, LinkedIn and GitHub.", live: true, ribbon: "#f4b9a0" },
];

export const liveSpreads = spreads.filter((s) => s.live);

export const spreadIndex = (path: string) => liveSpreads.findIndex((s) => s.path === path);
export const spreadById = (id: SpreadId) => spreads.find((s) => s.id === id)!;
