import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import ProjectPage from "@/components/work/ProjectPage";
import { getProject, projects } from "@/lib/projects";
import { projectLd, projectMeta } from "@/lib/seo";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return projectMeta((await params).slug);
}

// A project at its own address, for shared links and search engines. From
// inside the book the same page opens as a sheet (app/(book)/@sheet).
export default async function CaseStudyPage({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  return (
    <main className="sand-page tear-alone">
      <JsonLd data={projectLd(p, `/case-studies/${p.slug}`)} />
      <ProjectPage project={p} />
    </main>
  );
}
