import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import { getProject, projects } from "@/lib/content";
import { pageMeta, projectLd } from "@/lib/seo";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = getProject((await params).slug);
  return p ? pageMeta({ title: `${p.title}: case study`, description: p.summary, path: `/case-studies/${p.slug}` }) : {};
}

// The full case study for one project, readable without the 3D book.
export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  const sections = [
    ...(p.caseStudy?.sections.map((s) => ({ h: s.heading, body: s.body })) ?? []),
    { h: "How it fits together", body: [p.architecture] },
  ];
  return (
    <div className="sand-page min-h-screen px-3 py-6 sm:px-6 sm:py-12">
      <article className="paper-card mx-auto max-w-3xl p-6 sm:p-12">
        <JsonLd data={projectLd(p, `/case-studies/${p.slug}`)} />
        <div className="flex flex-wrap gap-4 text-sm">
          <Link href="/" className="link-ink">← Back to the scrapbook</Link>
          <Link href="/shortcut#work" className="link-ink">All work</Link>
        </div>
        <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-rust">{p.category} · {p.year} · {p.role.join(", ")}</p>
        <h1 className="mt-1 font-display text-4xl font-bold sm:text-5xl">{p.title}</h1>
        <p className="mt-2 font-display text-xl italic">{p.tagline}</p>
        <p className="mt-6 text-lg leading-relaxed">{p.summary}</p>
        {sections.map((s) => (
          <section key={s.h} className="mt-8">
            <h2 className="font-display text-2xl font-semibold">{s.h}</h2>
            {s.body.map((para) => (
              <p key={para} className="mt-2 text-lg leading-relaxed">{para}</p>
            ))}
          </section>
        ))}
        {p.decisions.length > 0 && (
          <section className="mt-8">
            <h2 className="font-display text-2xl font-semibold">Choices & why</h2>
            <ul className="mt-2 space-y-3 text-lg">
              {p.decisions.map((d) => (
                <li key={d.choice}><strong>{d.choice}.</strong> {d.why}</li>
              ))}
            </ul>
          </section>
        )}
        <p className="mt-8 opacity-80">Built with {p.stack.join(" · ")}</p>
      </article>
    </div>
  );
}
