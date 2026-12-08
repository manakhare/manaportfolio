"use client";

import Link from "next/link";
import { useState } from "react";
import { motion } from "framer-motion";
import { history, profile, projects } from "@/lib/content";
import { registerAnchor } from "@/lib/anchors";

const rise = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay: 1.2, ease: "easeOut" as const },
};

export function ForkIntro() {
  return (
    <motion.div {...rise} className="pointer-events-none fixed inset-x-0 bottom-20 z-20 px-6 text-center">
      <p className="text-base text-mist/80 sm:text-lg">
        {profile.disciplines.join(" · ")}. Scroll, swipe or press ↓ to walk on.
      </p>
    </motion.div>
  );
}

// At the forest entrance the visitor chooses the long way or the shortcut.
export function ForestChoice() {
  return (
    <motion.div {...rise} className="fixed inset-x-0 bottom-20 z-20 flex flex-col items-center gap-3 px-6 sm:bottom-24">
      <p className="text-center text-mist/85">The path splits again. How much time do you have?</p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Link href="/hollow" className="glass rounded-full px-6 py-3 text-center font-display text-lg text-glow hover:bg-moss/60">
          Explore the long way
        </Link>
        <Link href="/shortcut" className="glass rounded-full px-6 py-3 text-center font-display text-lg hover:text-glow">
          Take the shortcut (1-minute read)
        </Link>
      </div>
    </motion.div>
  );
}

// Inside the tree: the welcome on the wall, shortcuts, and history as growth rings.
export function HollowPanel() {
  const [rings, setRings] = useState(false);
  const [active, setActive] = useState(history.length - 1);
  return (
    <motion.section
      {...rise}
      aria-label="About me"
      data-allow-scroll
      className="parchment fixed inset-x-3 bottom-16 top-[26vh] z-20 mx-auto max-w-xl overflow-y-auto rounded-lg p-5 sm:inset-x-auto sm:left-1/2 sm:w-[min(36rem,90vw)] sm:-translate-x-1/2 sm:p-7 lg:bottom-auto"
    >
      {!rings ? (
        <>
          <h1 className="font-display text-3xl">Welcome to my world</h1>
          {profile.bio.map((p) => (
            <p key={p} className="mt-3 text-lg leading-relaxed">{p}</p>
          ))}
          <div className="mt-5 grid grid-cols-2 gap-2 text-center font-display">
            <Link href="/falls" className="rounded bg-ink px-3 py-2 text-parchment hover:bg-moss">Projects</Link>
            <button onClick={() => setRings(true)} className="rounded bg-ink px-3 py-2 text-parchment hover:bg-moss">History</button>
            <a href={profile.resume} className="rounded bg-ink px-3 py-2 text-parchment hover:bg-moss">Resume</a>
            <Link href="/meadow" className="rounded bg-ink px-3 py-2 text-parchment hover:bg-moss">Contact</Link>
          </div>
          <p className="mt-4 text-sm italic opacity-75">Look for the glowing crack in the wall. It leads to the falls.</p>
        </>
      ) : (
        <>
          <button onClick={() => setRings(false)} className="text-sm underline">← back to the wall</button>
          <h2 className="mt-2 font-display text-3xl">The rings of this tree</h2>
          <p className="opacity-75">Each ring is a year of growth. Choose one.</p>
          <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start">
            <div className="relative aspect-square w-48 shrink-0">
              {history.map((h, i) => {
                const size = 100 - i * (70 / history.length);
                return (
                  <button
                    key={h.title}
                    onClick={() => setActive(history.length - 1 - i)}
                    aria-label={`${h.year}: ${h.title}`}
                    aria-pressed={active === history.length - 1 - i}
                    className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 ${
                      active === history.length - 1 - i ? "border-moss bg-glow/40" : "border-ink/50 bg-parchment-deep/40"
                    }`}
                    style={{ width: `${size}%`, height: `${size}%` }}
                  />
                );
              }).reverse()}
            </div>
            <div aria-live="polite">
              <p className="text-sm uppercase tracking-[0.25em] opacity-70">{history[active].year}</p>
              <h3 className="font-display text-2xl">{history[active].title}</h3>
              <p className="mt-1 leading-relaxed">{history[active].detail}</p>
            </div>
          </div>
        </>
      )}
    </motion.section>
  );
}

// At the falls: projects float in the scene; this offers a plain list for anyone who prefers it.
export function FallsPanel() {
  const [list, setList] = useState(false);
  return (
    <>
      {/* Titles float over their stones and are always visible, not only on hover. */}
      {!list &&
        projects.map((p) => (
          <Link
            key={p.slug}
            ref={registerAnchor(`project:${p.slug}`)}
            href={`/falls/${p.slug}`}
            style={{ visibility: "hidden" }}
            className="glass fixed left-0 top-0 z-10 rounded-md px-2 py-1 text-center whitespace-nowrap text-mist hover:text-glow lg:px-3 lg:py-1.5"
          >
            <span className="block font-display text-[13px] leading-tight lg:text-[15px]">{p.title}</span>
            <span className="block text-[10px] uppercase tracking-[0.2em] opacity-70 lg:text-[11px]">{p.category}</span>
          </Link>
        ))}
      <button
        onClick={() => setList((v) => !v)}
        className="glass fixed bottom-16 left-1/2 z-30 -translate-x-1/2 rounded-full px-4 py-2 text-sm hover:text-glow lg:bottom-16"
        aria-expanded={list}
      >
        {list ? "Back to the falls" : "View as list"}
      </button>
      {list && (
        <motion.section
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          aria-label="Projects"
          data-allow-scroll
          className="parchment fixed inset-x-3 bottom-28 top-[24vh] z-30 mx-auto max-w-2xl overflow-y-auto rounded-lg p-5"
        >
          <h1 className="font-display text-3xl">Things I built</h1>
          <ul className="mt-3 divide-y divide-ink/20">
            {projects.map((p) => (
              <li key={p.slug}>
                <Link href={`/falls/${p.slug}`} className="block py-3 hover:bg-ink/5">
                  <span className="text-xs uppercase tracking-[0.25em] opacity-70">{p.category}</span>
                  <span className="block font-display text-xl">{p.title}</span>
                  <span className="block opacity-80">{p.tagline}</span>
                </Link>
              </li>
            ))}
          </ul>
        </motion.section>
      )}
    </>
  );
}

export function MeadowPanel() {
  return (
    <motion.section
      {...rise}
      aria-label="Contact"
      className="parchment fixed inset-x-3 bottom-16 z-20 mx-auto max-w-lg rounded-lg p-6 text-center sm:bottom-20"
    >
      <h1 className="font-display text-3xl">Let&apos;s make something</h1>
      <p className="mt-2 text-lg">Got a project, a role, or a strange idea? I&apos;d love to hear it.</p>
      <a href={`mailto:${profile.email}`} className="mt-4 inline-block rounded-full bg-ink px-6 py-2.5 font-display text-lg text-parchment hover:bg-moss">
        {profile.email}
      </a>
      <div className="mt-4 flex justify-center gap-4">
        {profile.socials.map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-moss">
            {s.label}
          </a>
        ))}
        <a href={profile.resume} className="underline underline-offset-4 hover:text-moss">Resume</a>
      </div>
    </motion.section>
  );
}
