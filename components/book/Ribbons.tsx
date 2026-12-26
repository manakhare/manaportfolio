"use client";

import Link from "next/link";
import { liveSpreads } from "@/lib/spreads";
import { useSpreadPath } from "@/lib/use-spread-path";

// Bookmark tabs sticking out of the book's edge: one per spread. Real links,
// so every section is one click (and one crawl) away.
export default function Ribbons() {
  const pathname = useSpreadPath();
  return (
    <nav className="ribbons" aria-label="Sections">
      {liveSpreads.map((s) => (
        <Link key={s.id} href={s.path} scroll={false} className="ribbon" style={{ ["--ribbon" as string]: s.ribbon }} aria-current={s.path === pathname ? "page" : undefined}>
          {s.title}
        </Link>
      ))}
    </nav>
  );
}
