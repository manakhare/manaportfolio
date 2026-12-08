"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import type { Project } from "@/lib/content";

// A project opens like a book: video on the left page, the story on the right.
// On phones it becomes a full-screen sheet with the video on top.
export default function BookModal({ project }: { project: Project }) {
  const router = useRouter();
  const closeRef = useRef<HTMLButtonElement>(null);
  const close = () => router.push("/falls");

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && router.push("/falls");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <motion.div
      className="fixed inset-0 z-50 grid place-items-center bg-black/65 sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      onClick={close}
    >
      <motion.article
        role="dialog"
        aria-modal="true"
        aria-labelledby="book-title"
        className="parchment relative grid h-full w-full max-w-6xl overflow-hidden sm:h-auto sm:max-h-[88vh] sm:rounded-lg md:grid-cols-2"
        initial={{ rotateY: -12, scale: 0.96, opacity: 0 }}
        animate={{ rotateY: 0, scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{ transformPerspective: 1400 }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          ref={closeRef}
          onClick={close}
          aria-label="Close the book"
          className="absolute right-3 top-3 z-10 grid h-9 w-9 place-items-center rounded-full bg-ink/80 text-parchment hover:bg-ink"
        >
          ✕
        </button>

        {/* Left page: the video. */}
        <div className="flex items-center bg-ink/10 p-4 md:border-r md:border-ink/25 md:p-8">
          {project.video ? (
            <video className="w-full rounded shadow-lg" src={project.video} poster={project.poster} controls muted playsInline preload="none" />
          ) : (
            <div className="grid aspect-video w-full place-items-center rounded border border-dashed border-ink/40 text-center text-sm italic opacity-70">
              Video coming soon
            </div>
          )}
        </div>

        {/* Right page: the tale. */}
        <div data-allow-scroll className="overflow-y-auto p-5 pb-10 sm:p-8 md:max-h-[88vh]">
          <p className="text-xs uppercase tracking-[0.3em] opacity-70">{project.category} · {project.year}</p>
          <h2 id="book-title" className="mt-1 font-display text-3xl sm:text-4xl">{project.title}</h2>
          <p className="mt-1 italic opacity-80">{project.tagline}</p>
          <p className="mt-4 text-lg leading-relaxed">{project.summary}</p>

          {project.links.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2">
              {project.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="rounded-full bg-ink px-4 py-1.5 text-sm text-parchment hover:bg-moss">
                  {l.label} ↗
                </a>
              ))}
            </div>
          )}

          <h3 className="mt-6 font-display text-xl">My part</h3>
          <p>{project.role.join(" · ")}</p>
          <h3 className="mt-4 font-display text-xl">Built with</h3>
          <ul className="mt-1 flex flex-wrap gap-1.5">
            {project.stack.map((s) => (
              <li key={s} className="rounded border border-ink/30 px-2 py-0.5 text-sm">{s}</li>
            ))}
          </ul>
          <h3 className="mt-4 font-display text-xl">How it fits together</h3>
          <p className="leading-relaxed">{project.architecture}</p>
          {project.decisions.length > 0 && (
            <>
              <h3 className="mt-4 font-display text-xl">Choices & why</h3>
              <ul className="mt-1 space-y-2">
                {project.decisions.map((d) => (
                  <li key={d.choice}>
                    <strong>{d.choice}.</strong> {d.why}
                  </li>
                ))}
              </ul>
            </>
          )}
          {project.caseStudy && (
            <Link href={`/case-studies/${project.slug}`} className="mt-6 inline-block font-display text-lg underline underline-offset-4 hover:text-moss">
              Read the full tale →
            </Link>
          )}
        </div>
      </motion.article>
    </motion.div>
  );
}
