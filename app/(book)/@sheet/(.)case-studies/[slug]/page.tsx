import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProjectPage from "@/components/work/ProjectPage";
import Sheet from "@/components/work/Sheet";
import { getProject, projects } from "@/lib/projects";
import { projectMeta } from "@/lib/seo";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return projectMeta((await params).slug);
}

// Opening a project from inside the book tears its page out over the book.
// Opening the same address directly gets app/case-studies/[slug] instead.
export default async function ProjectSheet({ params }: { params: Promise<{ slug: string }> }) {
  const p = getProject((await params).slug);
  if (!p) notFound();
  return (
    <Sheet label={p.title}>
      <ProjectPage project={p} inSheet />
    </Sheet>
  );
}
