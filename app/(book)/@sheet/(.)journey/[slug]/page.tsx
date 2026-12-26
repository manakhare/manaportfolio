import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JobPage from "@/components/work/JobPage";
import Sheet from "@/components/work/Sheet";
import { getJob, jobs } from "@/lib/content";
import { jobMeta } from "@/lib/seo";

export function generateStaticParams() {
  return jobs.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return jobMeta((await params).slug);
}

// Pressing a ticket on the Journey spread tears its page out over the book.
// Opening the same address directly gets app/journey/[slug] instead.
export default async function JobSheet({ params }: { params: Promise<{ slug: string }> }) {
  const j = getJob((await params).slug);
  if (!j) notFound();
  return (
    <Sheet label={`${j.role}, ${j.company}`}>
      <JobPage job={j} inSheet />
    </Sheet>
  );
}
