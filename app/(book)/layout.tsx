import Link from "next/link";
import WaveSound from "@/components/beach/WaveSound";
import BeachCanvas from "@/components/book/BeachCanvas";
import BookController from "@/components/book/BookController";
import Ribbons from "@/components/book/Ribbons";
import SandProps from "@/components/book/SandProps";
import { profile } from "@/lib/content";

// Runs before first paint. On a first visit to the home page (and only when
// motion is welcome) the book starts closed so the cover can open; the book
// controller opens it. If the JavaScript never arrives, it opens anyway after
// a few seconds: the content is never held hostage by the intro.
const introScript = `(function(){try{var d=document.documentElement;if(location.pathname!=="/")return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;if(sessionStorage.getItem("mk-opened"))return;d.dataset.intro="closed";setTimeout(function(){if(d.dataset.intro==="closed")d.dataset.intro="open"},5000)}catch(e){}})();`;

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
            {/* The front cover, only shown while the book opens on a first visit. */}
            <div className="cover-leaf" aria-hidden>
              <div className="cover-face">
                <div className="cover-label">
                  <strong>{profile.name}</strong>
                  <span>field notes</span>
                </div>
              </div>
            </div>
            {children}
            <div className="turn-layer" aria-hidden />
            <Ribbons />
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
