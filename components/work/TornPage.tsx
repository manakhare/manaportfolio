import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import type { Job } from "@/lib/content";
import { tornPolygon } from "@/lib/torn";

// A page torn from the scrapbook: ripped top edge, a cross to put it back, and
// a link to the next one. Projects and jobs are both printed on it. The same
// page is used over the open book (inSheet) and at its own address, so a
// shared link shows it all.
export default function TornPage({
  kind,
  ink,
  seed,
  home,
  next,
  inSheet = false,
  children,
}: {
  kind: string;
  ink: string;
  seed: number; // the shape of the rip
  home: string; // the spread it was torn from
  next: { href: string; label: string; title: string };
  inSheet?: boolean;
  children: ReactNode;
}) {
  const nextLabel = (
    <>
      <span>{next.label}</span> {next.title}
    </>
  );
  return (
    <article className={`tear tear-${kind}`} style={{ "--ink": ink } as CSSProperties}>
      <div className="tear-edge" aria-hidden>
        <span style={{ clipPath: tornPolygon(31, { jag: 52, steps: 62, edges: "t" }) }} />
        <span style={{ clipPath: tornPolygon(seed, { jag: 48, steps: 74, edges: "t" }) }} />
      </div>
      <Link href={home} scroll={false} className="tear-close" aria-label="Close this page" data-close={inSheet ? "" : undefined}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden>
          <path d="M5 5.5 C 9 9.5, 15 15, 19 18.5 M19 5 C 15 9, 9.5 14.5, 5 19" />
        </svg>
      </Link>

      <div className="tear-body">
        {children}
        <footer className="tear-foot">
          {/* In the sheet, swap pages without adding history, so closing always
              lands back in the book. On its own page this is a plain link: the
              book isn't there to tear a page out of. */}
          {inSheet ? (
            <Link href={next.href} replace scroll={false}>
              {nextLabel}
            </Link>
          ) : (
            <a href={next.href}>{nextLabel}</a>
          )}
        </footer>
      </div>
    </article>
  );
}

export function Section({ title, children, wide }: { title: string; children: ReactNode; wide?: boolean }) {
  return (
    <section className={`tear-section ${wide ? "is-wide" : ""}`}>
      <h2>{title}</h2>
      {children}
    </section>
  );
}

export function Pairs({ items }: { items: { t: string; d: string }[] }) {
  return (
    <dl className="tear-pairs">
      {items.map((x) => (
        <div key={x.t}>
          <dt>{x.t}</dt>
          <dd>{x.d}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Stack({ items }: { items: string[] }) {
  return (
    <ul className="tear-stack">
      {items.map((x) => (
        <li key={x}>{x}</li>
      ))}
    </ul>
  );
}

// What got quicker or smaller, as bars.
export function Cuts({ items }: { items: NonNullable<Job["cuts"]> }) {
  return (
    <ul className="cuts">
      {items.map((c) => (
        <li key={c.what}>
          <h3>{c.what}</h3>
          <p>
            {c.before ? (
              <>
                <span>{c.before}</span> <span className="cuts-to">to</span>{" "}
              </>
            ) : null}
            <strong>{c.after}</strong>
          </p>
          {/* The whole bar is before; the inked part is what was left. */}
          <span className="cuts-bar" aria-hidden style={{ "--left": c.left } as CSSProperties} />
        </li>
      ))}
    </ul>
  );
}
