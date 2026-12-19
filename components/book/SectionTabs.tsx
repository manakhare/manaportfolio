"use client";

import { useEffect, useRef, useState } from "react";

// Bookmark tabs for the one-page view: a column of ribbons down the right edge
// on wide screens, a strip along the bottom on smaller ones. The tab for the
// section you're reading stands out. Plain links, so they work without JS.
export type Section = { id: string; label: string; tone: string };

export default function SectionTabs({ sections }: { sections: Section[] }) {
  const [current, setCurrent] = useState(sections[0]?.id);
  const list = useRef<HTMLUListElement>(null);

  // On the bottom strip, keep the current tab in view.
  useEffect(() => {
    const ul = list.current;
    const tab = ul?.querySelector<HTMLElement>("[aria-current]");
    if (!ul || !tab || ul.scrollWidth <= ul.clientWidth) return;
    ul.scrollTo({ left: tab.offsetLeft - (ul.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
  }, [current]);

  useEffect(() => {
    // The section crossing a line a third of the way down the screen is current.
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const hit = sections.find((s) => seen.get(s.id));
        if (hit) setCurrent(hit.id);
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, [sections]);

  return (
    <nav aria-label="Sections" className="section-tabs">
      <ul ref={list}>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className="section-tab" style={{ ["--tab" as string]: s.tone }} aria-current={current === s.id ? "location" : undefined}>
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
