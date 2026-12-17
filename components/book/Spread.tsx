import Link from "next/link";
import type { ReactNode } from "react";
import JsonLd from "@/components/seo/JsonLd";
import { breadcrumbLd } from "@/lib/seo";
import { liveSpreads, spreadById, type SpreadId } from "@/lib/spreads";

// One open spread of the scrapbook, rendered on the server as plain HTML: two
// pages, an optional layer that spans both (things sitting on the book), and
// real prev/next links at the page corners. The client book controller turns
// these pages in 3D; without JS the links still work.
export default function Spread({ id, left, right, overlay, ld }: { id: SpreadId; left: ReactNode; right: ReactNode; overlay?: ReactNode; ld?: object }) {
  const def = spreadById(id);
  const i = liveSpreads.findIndex((s) => s.id === id);
  const prev = liveSpreads[i - 1];
  const next = liveSpreads[i + 1];
  const crumbs = id === "hello" ? null : breadcrumbLd([{ name: "Mana Khare", path: "/" }, { name: def.title, path: def.path }]);
  return (
    <article className="spread" data-spread={id} aria-labelledby={`${id}-title`}>
      {ld ? <JsonLd data={ld} /> : null}
      {crumbs ? <JsonLd data={{ "@context": "https://schema.org", ...crumbs }} /> : null}
      <section className="page page-left" aria-label={`${def.title}, left page`}>
        <div className="page-face">{left}</div>
      </section>
      <section className="page page-right" aria-label={`${def.title}, right page`}>
        <div className="page-face">{right}</div>
      </section>
      {overlay ? (
        <div className="spread-overlay" aria-hidden>
          {overlay}
        </div>
      ) : null}
      <nav className="corners" aria-label="Turn the page">
        {prev ? (
          <Link href={prev.path} className="corner corner-prev" rel="prev" scroll={false}>
            <span>← {prev.title}</span>
          </Link>
        ) : null}
        {next ? (
          <Link href={next.path} className="corner corner-next" rel="next" scroll={false}>
            <span>{next.title} →</span>
          </Link>
        ) : null}
      </nav>
    </article>
  );
}
