// Structured data (schema.org JSON-LD) and metadata helpers, all built from
// lib/content.ts so search engines, answer engines and LLMs read the same facts
// as visitors.
import type { Metadata } from "next";
import { faq, history, profile, site, type Project } from "./content";

export const absolute = (path = "/") => new URL(path, site.url).toString();

const sameAs = profile.socials.map((s) => s.href).filter((href) => !/^https:\/\/(www\.)?[a-z]+\.com\/$/.test(href)); // skip TODO placeholders

const personId = absolute("/#person");

export function personLd() {
  const jobs = history.filter((h) => /Engineer|Intern/.test(h.title));
  return {
    "@type": "Person",
    "@id": personId,
    name: profile.name,
    jobTitle: profile.role,
    description: profile.summary,
    url: absolute("/"),
    image: absolute("/assets/scrapbook/me-cutout.webp"),
    email: `mailto:${profile.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
    knowsAbout: Object.values(profile.skills).flat(),
    alumniOf: { "@type": "CollegeOrUniversity", name: "Lakshmi Narain College of Technology, Bhopal" },
    hasOccupation: jobs.map((j) => ({ "@type": "Role", roleName: j.title, startDate: j.year.split("–")[0], description: j.detail })),
    ...(sameAs.length ? { sameAs } : {}),
  };
}

export function homeLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": absolute("/#website"), url: absolute("/"), name: `${profile.name} · ${profile.role}`, inLanguage: "en", publisher: { "@id": personId } },
      { "@type": "ProfilePage", "@id": absolute("/#profile"), url: absolute("/"), name: `${profile.name}, ${profile.role}`, mainEntity: { "@id": personId }, isPartOf: { "@id": absolute("/#website") } },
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
        dateCreated: p.year,
        keywords: p.stack.filter((s) => s !== "TODO").join(", "),
        creator: { "@type": "Person", "@id": personId, name: profile.name },
      },
      breadcrumbLd([
        { name: "Home", path: "/" },
        { name: "Work", path: "/shortcut#work" },
        { name: p.title, path },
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
    openGraph: { type: "website", url: path, title: title ? `${title} | ${profile.name}` : `${profile.name} | ${profile.role}`, description, siteName: profile.name, locale: site.locale, images: [card] },
    twitter: { card: "summary_large_image", title: title ? `${title} | ${profile.name}` : `${profile.name} | ${profile.role}`, description, images: [card] },
  };
}
