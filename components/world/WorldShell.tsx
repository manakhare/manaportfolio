"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { profile } from "@/lib/content";
import { registerAnchor } from "@/lib/anchors";
import { scenes, sceneIndexFromPath } from "@/lib/scenes";

const World = dynamic(() => import("./World"), {
  ssr: false,
  loading: () => (
    <div className="absolute inset-0 grid place-items-center">
      <p className="font-display text-lg tracking-widest text-glow animate-pulse">opening the book…</p>
    </div>
  ),
});

// Resume + contact are reachable from every scene, so nobody has to finish the story.
function CornerLinks() {
  return (
    <>
      <header className="pointer-events-none fixed left-4 top-4 z-30 sm:left-6 sm:top-5">
        <Link href="/" className="pointer-events-auto block">
          <span className="font-display text-xl text-parchment sm:text-2xl">{profile.name}</span>
          <span className="block text-xs uppercase tracking-[0.25em] text-mist/70">{profile.role}</span>
        </Link>
      </header>
      <nav aria-label="Quick links" className="fixed right-4 top-4 z-30 flex gap-2 text-sm sm:right-6 sm:top-5">
        <Link href="/shortcut" className="glass rounded-full px-3 py-1.5 hover:text-glow">Shortcut</Link>
        <a href={profile.resume} className="glass rounded-full px-3 py-1.5 hover:text-glow">Resume</a>
        <Link href="/meadow" className="glass hidden rounded-full px-3 py-1.5 hover:text-glow sm:inline-block">Contact</Link>
      </nav>
    </>
  );
}

// Parchment map: shows where you are and lets you travel anywhere.
function MapNav({ index }: { index: number }) {
  const [open, setOpen] = useState(false);
  const list = (
    <ol className="relative flex flex-col gap-1">
      <span aria-hidden className="absolute left-[11px] top-3 bottom-3 border-l-2 border-dashed border-ink/40" />
      {scenes.map((s, i) => (
        <li key={s.id}>
          <Link
            href={s.path}
            onClick={() => setOpen(false)}
            aria-current={i === index ? "location" : undefined}
            className="group relative flex items-center gap-3 rounded px-1 py-1.5"
          >
            <span
              className={`relative z-10 grid h-6 w-6 place-items-center rounded-full border-2 border-ink/60 text-[10px] ${
                i === index ? "bg-glow shadow-[0_0_14px_4px_rgba(217,236,111,0.7)]" : i < index ? "bg-ink/70 text-parchment" : "bg-parchment"
              }`}
            >
              {i + 1}
            </span>
            <span className={`font-display text-[15px] ${i === index ? "underline decoration-2 underline-offset-4" : "opacity-80 group-hover:opacity-100"}`}>
              {s.title}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
  return (
    <>
      <nav aria-label="Map of the journey" className="parchment fixed left-5 top-1/2 z-30 hidden -translate-y-1/2 rounded-md px-4 py-4 lg:block">
        <p className="mb-2 font-display text-xs uppercase tracking-[0.3em] opacity-70">Map</p>
        {list}
      </nav>
      {/* Mobile: a map button that opens a sheet. */}
      <button
        onClick={() => setOpen(true)}
        className="glass fixed bottom-4 left-4 z-30 rounded-full px-4 py-2 text-sm lg:hidden"
        aria-expanded={open}
      >
        🗺 Map · {scenes[index].title}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 bg-black/60 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)}>
            <motion.nav
              aria-label="Map of the journey"
              className="parchment absolute inset-x-3 bottom-3 rounded-lg p-5"
              initial={{ y: 40 }}
              animate={{ y: 0 }}
              exit={{ y: 40 }}
              onClick={(e) => e.stopPropagation()}
            >
              {list}
            </motion.nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function PoemLine({ index }: { index: number }) {
  const line = scenes[index].poem;
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[16vh] z-20 px-6 text-center">
      <AnimatePresence mode="wait">
        <motion.p
          key={line}
          initial={{ opacity: 0, y: 12, filter: "blur(6px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: -8, filter: "blur(6px)" }}
          transition={{ duration: 1.4, ease: "easeOut" }}
          className="glow-text font-display text-2xl sm:text-4xl"
        >
          {line}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

// Wheel, arrow keys, swipes and the "continue" button move one scene at a time.
// Panels marked data-allow-scroll keep native scrolling.
function useSceneStepper(index: number, enabled: boolean) {
  const router = useRouter();
  const lock = useRef(0);
  const acc = useRef(0);
  const go = useCallback(
    (dir: 1 | -1) => {
      const next = index + dir;
      if (next < 0 || next >= scenes.length) return;
      const now = Date.now();
      if (now < lock.current) return;
      lock.current = now + 1400;
      router.push(scenes[next].path);
    },
    [index, router]
  );

  useEffect(() => {
    if (!enabled) return;
    const scrollable = (t: EventTarget | null) => t instanceof Element && !!t.closest("[data-allow-scroll]");
    const onWheel = (e: WheelEvent) => {
      if (scrollable(e.target)) return;
      acc.current += e.deltaY;
      if (Math.abs(acc.current) > 80) {
        go(acc.current > 0 ? 1 : -1);
        acc.current = 0;
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (["ArrowDown", "PageDown", "ArrowRight"].includes(e.key)) go(1);
      if (["ArrowUp", "PageUp", "ArrowLeft"].includes(e.key)) go(-1);
    };
    let startY = 0;
    const onTouchStart = (e: TouchEvent) => (startY = e.touches[0].clientY);
    const onTouchEnd = (e: TouchEvent) => {
      if (scrollable(e.target)) return;
      const dy = startY - e.changedTouches[0].clientY;
      if (Math.abs(dy) > 60) go(dy > 0 ? 1 : -1);
    };
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [go, enabled]);

  return go;
}

export default function WorldShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const index = sceneIndexFromPath(pathname);
  const modalOpen = /^\/falls\/.+/.test(pathname);
  const go = useSceneStepper(index, !modalOpen);

  return (
    <div className="fixed inset-0 overflow-hidden bg-night">
      <div className="absolute inset-0">
        <World />
      </div>
      {/* Vignette keeps the edges dark and the eye on the path. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.75)_100%)]" />
      {/* Hover hint for glowing portals, positioned by the 3D scene. */}
      <span
        ref={registerAnchor("hint")}
        style={{ visibility: "hidden" }}
        className="glass pointer-events-none fixed left-0 top-0 z-10 rounded px-2 py-1 text-sm whitespace-nowrap text-glow"
      />
      <CornerLinks />
      <MapNav index={index} />
      <PoemLine index={index} />
      {/* No z-index here so the book popup can rise above the corner links. */}
      <main className="relative">{children}</main>
      {index < scenes.length - 1 && !modalOpen && (
        <button
          onClick={() => go(1)}
          className="fixed bottom-4 right-5 z-30 text-center text-sm text-mist/80 hover:text-glow lg:bottom-5 lg:right-auto lg:left-1/2 lg:-translate-x-1/2"
        >
          continue
          <span aria-hidden className="block animate-bounce text-lg leading-none">↓</span>
        </button>
      )}
    </div>
  );
}
