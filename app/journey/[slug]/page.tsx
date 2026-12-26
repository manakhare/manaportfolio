import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import JobPage from "@/components/work/JobPage";
import { getJob, jobs } from "@/lib/content";
import { jobLd, jobMeta } from "@/lib/seo";

export function generateStaticParams() {
  return jobs.map((j) => ({ slug: j.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  return jobMeta((await params).slug);
}

// A job at its own address, for shared links and search engines. From inside
// the book the same page opens as a sheet (app/(book)/@sheet).
export default async function JobAlone({ params }: { params: Promise<{ slug: string }> }) {
  const j = getJob((await params).slug);
  if (!j) notFound();
  return (
    <main className="sand-page tear-alone">
      <JsonLd data={jobLd(j)} />
      <JobPage job={j} />
    </main>
  );
}
