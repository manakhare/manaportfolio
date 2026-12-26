// Markdown versions of the site for LLMs and AI agents (/llms.txt and
// /llms-full.txt), generated from the same content the pages render.
import { faq, history, jobs, profile, services } from "./content";
import { categoryOf, projects } from "./projects";
import { absolute } from "./seo";
import { liveSpreads } from "./spreads";

export function llmsSummary() {
  const lines = [
    `# ${profile.name}`,
    "",
    `> ${profile.summary}`,
    "",
    profile.intro,
    "",
    "## Hire Mana for",
    ...services.map((s) => `- ${s.role}: ${s.text}`),
    "",
    "## Contact",
    `- Email: ${profile.email}`,
    ...profile.socials.map((s) => `- ${s.label}: ${s.href}`),
    "",
    "## Pages",
    `- [Hire me](${absolute("/hire")}): every role, with the work that shows it.`,
    ...liveSpreads.map((s) => `- [${s.title}](${absolute(s.path)}): ${s.description}`),
    `- [The shortcut](${absolute("/shortcut")}): everything on one page, no 3D.`,
    `- [Resume (PDF)](${absolute(profile.resume)})`,
    "",
    "## Jobs",
    ...jobs.map((j) => `- [${j.role}, ${j.company}](${absolute(`/journey/${j.slug}`)}): ${j.summary}`),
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
    ...profile.socials.map((s) => `- ${s.label}: ${s.href}`),
    `- Resume: ${absolute(profile.resume)}`,
    `- Website: ${absolute("/")}`,
    "",
    "## About",
    ...profile.bio.flatMap((p) => [p, ""]),
    `## Hire ${profile.shortName} for`,
    ...services.flatMap((s) => [`- **${s.role}.** ${s.text}`, ...s.proof.map((x) => `  - [${x.label}](${absolute(x.href)}): ${x.fact}`)]),
    "",
    "## Skills",
    ...Object.entries(profile.skills).map(([k, v]) => `- ${k}: ${v.join(", ")}`),
    "",
    "## Experience and education",
    ...history.flatMap(({ title, year, detail, job }) =>
      job ? [`- **${title}** (${job.start} to ${job.end}, ${job.place}). ${job.summary}`, ...job.did.map((x) => `  - ${x.text}`)] : [`- **${title}** (${year}). ${detail}`],
    ),
    "",
    "## Quick answers",
    ...faq.flatMap(({ q, a }) => [`### ${q}`, a, ""]),
    "## Projects",
    "",
  ];
  for (const p of projects) {
    out.push(`### ${p.title} (${p.year})`, "", `${p.tagline}. ${p.summary}`, "");
    out.push(`- Category: ${categoryOf(p).title}`, `- Role: ${p.role.join(", ")}`, `- ${p.stackLabel ?? "Built with"}: ${p.stack.join(", ")}`);
    for (const l of p.links) out.push(`- ${l.label}: ${l.href}`);
    out.push(`- Case study: ${absolute(`/case-studies/${p.slug}`)}`, "");
    if (p.features) out.push("**Features.**", ...p.features.flatMap((f) => f.items.map((x) => `- ${x}`)), "");
    if (p.idea) out.push("**What makes it different.**", ...p.idea.map((x) => `- **${x.heading}.** ${x.body}`), "");
    for (const g of p.screens ?? []) out.push(`**${g.heading}.** ${g.intro}`, ...g.items.map((x) => `- **${x.title}.** ${x.text}`), "");
    if (p.architecture) out.push(`**How it fits together.** ${p.architecture}`, "");
    if (p.layers) out.push("**Architecture, top to bottom.**", ...p.layers.map((l) => `- ${l.label}: ${l.parts.join(", ")}${l.via ? ` (reached by ${l.via})` : ""}`), "");
    if (p.flow) out.push(`**${p.flow.title}.**`, ...p.flow.steps.map((x, i) => `${i + 1}. ${x}`), "");
    if (p.decisions.length) out.push("**Choices and why.**", ...p.decisions.map((d) => `- **${d.choice}.** ${d.why}`), "");
    for (const s of p.caseStudy?.sections ?? []) out.push(`#### ${s.heading}`, ...s.body.flatMap((b) => [b, ""]));
    if (p.note) out.push(p.note, "");
  }
  return out.join("\n");
}
