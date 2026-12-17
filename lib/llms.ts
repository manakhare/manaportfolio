// Markdown versions of the site for LLMs and AI agents (/llms.txt and
// /llms-full.txt), generated from the same content the pages render.
import { faq, history, profile, projects } from "./content";
import { absolute } from "./seo";
import { liveSpreads } from "./spreads";

const real = (s: string) => !s.includes("TODO");

export function llmsSummary() {
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${profile.summary}`,
    "",
    profile.intro,
    "",
    "## Pages",
    ...liveSpreads.map((s) => `- [${s.title}](${absolute(s.path)}): ${s.description}`),
    `- [The shortcut](${absolute("/shortcut")}): everything on one page, no 3D.`,
    `- [Resume (PDF)](${absolute(profile.resume)})`,
    "",
    "## Case studies",
    ...projects.map((p) => `- [${p.title}](${absolute(`/case-studies/${p.slug}`)}): ${p.tagline}`),
    "",
    "## Optional",
    `- [Full profile, history and case studies](${absolute("/llms-full.txt")})`,
    "",
  ];
  return lines.join("\n");
}

export function llmsFull() {
  const out: string[] = [
    `# ${profile.name}, ${profile.role}`,
    "",
    `> ${profile.summary}`,
    "",
    `- Location: ${profile.location}`,
    `- Email: ${profile.email}`,
    `- Resume: ${absolute(profile.resume)}`,
    `- Website: ${absolute("/")}`,
    "",
    "## About",
    ...profile.bio.flatMap((p) => [p, ""]),
    "## Skills",
    ...Object.entries(profile.skills).map(([k, v]) => `- ${k}: ${v.join(", ")}`),
    "",
    "## Experience and education",
    ...history.map((h) => `- **${h.year}, ${h.title}.** ${h.detail}`),
    "",
    "## Quick answers",
    ...faq.flatMap(({ q, a }) => [`### ${q}`, a, ""]),
    "## Projects",
    "",
  ];
  for (const p of projects) {
    out.push(`### ${p.title} (${p.year})`, "", `${p.tagline}. ${real(p.summary) ? p.summary : ""}`.trim(), "");
    out.push(`- Category: ${p.category}`, `- Role: ${p.role.join(", ")}`);
    const stack = p.stack.filter(real);
    if (stack.length) out.push(`- Stack: ${stack.join(", ")}`);
    out.push(`- Case study: ${absolute(`/case-studies/${p.slug}`)}`, "");
    if (real(p.architecture)) out.push(`**How it fits together.** ${p.architecture}`, "");
    for (const d of p.decisions) out.push(`- **${d.choice}.** ${d.why}`);
    if (p.decisions.length) out.push("");
    for (const s of p.caseStudy?.sections ?? []) out.push(`#### ${s.heading}`, ...s.body.flatMap((b) => [b, ""]));
  }
  return out.join("\n");
}
