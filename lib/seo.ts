// Structured data (schema.org JSON-LD) and metadata helpers, all built from
// lib/content.ts so search engines, answer engines and LLMs read the same facts
// as visitors.
import type { Metadata } from "next";
import { faq, getJob, jobs, profile, services, site, type Job } from "./content";
import { getProject, type Project } from "./projects";

export const absolute = (path = "/") => new URL(path, site.url).toString();

// "Apr 2025" to "2025-04", the form structured data wants.
const isoMonth = (month: string) => {
  const [name, year] = month.split(" ");
  const n = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"].indexOf(name) + 1;
  return `${year}-${String(n).padStart(2, "0")}`;
};

const personId = absolute("/#person");

export function personLd() {
  return {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    jobTitle: [profile.role, ...services.map((s) => s.role)],
    description: profile.summary,
    url: absolute("/"),
    image: absolute("/assets/scrapbook/me-cutout.webp"),
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
    knowsAbout: ["Web development", "Web performance", "Generative AI", "Product design", ...Object.values(profile.skills).flat()],
    alumniOf: { "@type": "CollegeOrUniversity", name: "Lakshmi Narain College of Technology, Bhopal" },
    // Past jobs: a Role carries the dates, so nobody reads them as current.
    worksFor: jobs.map((j) => ({ "@type": "OrganizationRole", roleName: j.role, startDate: isoMonth(j.start), endDate: isoMonth(j.end), description: j.summary, worksFor: { "@type": "Organization", name: j.company } })),
    makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name: s.role, description: s.text } })),
    sameAs: profile.socials.map((s) => s.href),
  };
}

export function homeLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": absolute("/#website"), url: absolute("/"), name: profile.name, inLanguage: "en", publisher: { "@id": personId } },
      { "@type": "ProfilePage", "@id": absolute("/#profile"), url: absolute("/"), name: `${profile.name}, ${profile.role}`, dateModified: site.updated, mainEntity: { "@id": personId }, isPartOf: { "@id": absolute("/#website") } },
      personLd(),
    ],
  };
}

export function faqLd() {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
}

export function projectLd(p: Project, path: string) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": absolute(path),
        name: p.title,
        headline: p.tagline,
        description: p.summary,
        url: absolute(path),
        dateCreated: p.year.slice(0, 4),
        ...(p.shots || p.video ? { image: absolute(p.shots?.[0].src ?? p.video!.poster) } : {}),
        ...(p.video
          ? {
              video: {
                "@type": "VideoObject",
                name: `${p.title}: screen recording`,
                description: p.summary,
                thumbnailUrl: absolute(p.video.poster),
                contentUrl: absolute(p.video.src),
                uploadDate: `${p.video.added}T00:00:00+05:30`,
                duration: `PT${p.video.seconds}S`,
              },
            }
          : {}),
        keywords: p.stack.join(", "),
        creator: { "@type": "Person", "@id": personId, name: profile.name },
      },
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Work", path: "/work" },
        { name: p.title, path },
      ]),
    ],
  };
}

export function jobLd(j: Job) {
  return {
    "@context": "https://schema.org",
    ...breadcrumbLd([
      { name: "Home", path: "/" },
      { name: "Journey", path: "/journey" },
      { name: j.company, path: `/journey/${j.slug}` },
    ]),
  };
}

export function hireLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebPage", "@id": absolute("/hire"), url: absolute("/hire"), name: `Hire ${profile.name}`, description: hireDescription, dateModified: site.updated, about: { "@id": personId }, isPartOf: { "@id": absolute("/#website") } },
      personLd(),
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Hire me", path: "/hire" },
      ]),
    ],
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absolute(it.path) })),
  };
}

// Page metadata with a canonical URL and matching social cards.
// app/opengraph-image.tsx renders this card at build time. A page that sets its
// own openGraph replaces its parent's wholesale, so every page names it again.
const card = { url: "/opengraph-image", width: 1200, height: 630, alt: `${profile.name}, ${profile.role.toLowerCase()} in ${profile.location}` };

export function pageMeta({ title, description, path }: { title?: string; description: string; path: string }): Metadata {
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, title: title ? `${profile.name} | ${title}` : site.title, description, siteName: profile.name, locale: site.locale, images: [card] },
    twitter: { card: "summary_large_image", title: title ? `${profile.name} | ${title}` : site.title, description, images: [card] },
  };
}

const hireDescription = `Hire ${profile.name}, a web, mobile and full-stack developer in Bengaluru, for AI consulting, web performance and freelance projects, with work to show for each.`;
export const hireMeta = pageMeta({ title: "Freelance Full-Stack & AI Developer, Bengaluru", description: hireDescription, path: "/hire" });

// Search results show about 160 characters, so use as many whole sentences of
// the summary as fit.
function snippet(p: Project) {
  let out = "";
  for (const s of p.summary.match(/[^.]+\.(?=\s|$)/g) ?? []) {
    if ((out + s).length > 160) break;
    out += s;
  }
  return out || `${p.title}: ${p.tagline.charAt(0).toLowerCase() + p.tagline.slice(1)}. Market research, product and design by ${profile.name}.`;
}

// The same title and description whether a project is open as a sheet over the
// book or at its own address.
export function projectMeta(slug: string): Metadata {
  const p = getProject(slug);
  return p ? pageMeta({ title: `${p.title}: ${p.stackLabel ? "product design" : p.category === "Concept" ? "concept website" : "full-stack"} case study`, description: snippet(p), path: `/case-studies/${p.slug}` }) : {};
}

export function jobMeta(slug: string): Metadata {
  const j = getJob(slug);
  return j ? pageMeta({ title: `${j.role} at ${j.company}`, description: j.summary, path: `/journey/${j.slug}` }) : {};
}
