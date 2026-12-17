import Link from "next/link";
import WaveSound from "@/components/beach/WaveSound";
import BeachCanvas from "@/components/book/BeachCanvas";
import BookController from "@/components/book/BookController";
import Cover from "@/components/book/Cover";
import Ribbons from "@/components/book/Ribbons";
import SandProps from "@/components/book/SandProps";
import { profile } from "@/lib/content";

// Runs before first paint. Landing on the home page, the scrapbook lies
// closed on the sand until you tap it (or press a key, scroll or swipe).
// If the JavaScript never arrives, it opens by itself so the content is never
// held hostage by the cover.
const introScript = `(function(){try{var d=document.documentElement;if(location.pathname!=="/")return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.dataset.intro="closed";setTimeout(function(){if(d.dataset.intro==="closed"&&!("ready" in d.dataset))d.dataset.intro="open"},8000)}catch(e){}})();`;

export default function BookLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: introScript }} />
      {/* Start the 3D textures with the HTML rather than after the JS.
          crossOrigin matches three's loader so the preloaded copy is reused. */}
      <link rel="preload" as="image" href="/assets/scrapbook/cover.webp" crossOrigin="anonymous" />
      <link rel="preload" as="image" href="/assets/scrapbook/beach-wide.webp" crossOrigin="anonymous" media="(orientation: landscape)" />
      <link rel="preload" as="image" href="/assets/scrapbook/beach-tall.webp" crossOrigin="anonymous" media="(orientation: portrait)" />
      <a href="#main" className="sr-only-focusable pill fixed left-3 top-3 z-50">
        Skip to content
      </a>
      <div className="stage">
        <BeachCanvas />
        <SandProps />
        <main id="main" className="scroller">
          <div className="book">
            <Cover />
            {children}
            <div className="turn-layer" aria-hidden />
            <div className="rings" aria-hidden />
            <Ribbons />
            {/* Shown only while the book is closed. */}
            <button type="button" className="cover-hit" aria-label={`Open ${profile.name}'s scrapbook`} />
            <p className="open-hint" aria-hidden>
              <svg viewBox="0 0 60 40" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M56 32 C 40 38, 18 32, 8 12 M8 12 L7 25 M8 12 L20 16" />
              </svg>
              psst… open me
            </p>
          </div>
        </main>

        <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-[max(12px,env(safe-area-inset-left))] pt-[max(10px,env(safe-area-inset-top))] sm:px-6">
          <Link href="/" className="pointer-events-auto pill font-display font-semibold" aria-label={`${profile.name}, home`} scroll={false}>
            {profile.name}
          </Link>
          <nav aria-label="Quick links" className="pointer-events-auto flex gap-2">
            <Link href="/work" className="pill hidden sm:inline-flex" scroll={false}>
              Work
            </Link>
            <a href={profile.resume} className="pill">
              Resume
            </a>
            <Link href="/contact" className="pill hidden sm:inline-flex" scroll={false}>
              Say hi
            </Link>
            <WaveSound />
          </nav>
        </header>

        <BookController />

        <footer className="book-hint pointer-events-none fixed inset-x-0 bottom-0 z-30 flex justify-center pb-[max(8px,env(safe-area-inset-bottom))]">
          <p className="pointer-events-auto rounded-full bg-[rgba(247,240,227,0.8)] px-4 py-2 text-center text-[13px] text-navy/80 shadow-sm backdrop-blur">
            Turn pages with the corners, ← → or a scroll ·{" "}
            <Link href="/shortcut" className="font-semibold underline underline-offset-2">
              Everything on one page
            </Link>
          </p>
        </footer>
      </div>
    </>
  );
}
