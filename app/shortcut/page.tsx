import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { faq, history, profile, projects } from "@/lib/content";
import { faqLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Everything on one page", description: `${profile.summary} Work, skills, experience and quick answers on one page.`, path: "/shortcut" });

// The "shortcut" path: the same content, readable in about a minute, no 3D required.
export default function ShortcutPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,#12261b,#050b09_60%)] px-4 pb-20 sm:px-6">
      <nav className="mx-auto flex max-w-5xl items-center justify-between py-6 text-sm">
        <Link href="/" className="font-display text-xl text-parchment">{profile.name}</Link>
        <div className="flex gap-4">
          <a href={profile.resume} className="hover:text-glow">Resume</a>
          <a href={`mailto:${profile.email}`} className="hover:text-glow">Contact</a>
          <Link href="/" className="text-glow hover:underline">Open the scrapbook →</Link>
        </div>
      </nav>

      <header className="mx-auto max-w-5xl pt-10 sm:pt-16">
        <p className="text-sm uppercase tracking-[0.3em] text-glow">{profile.disciplines.join(" · ")}</p>
        <h1 className="mt-3 font-display text-5xl text-parchment sm:text-7xl">{profile.name}</h1>
        <p className="mt-2 text-2xl text-mist">{profile.role}</p>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-mist/85">{profile.summary}</p>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed text-mist/85">{profile.intro}</p>
      </header>

      <JsonLd data={faqLd()} />
      <section aria-labelledby="answers" className="mx-auto mt-16 max-w-5xl">
        <h2 id="answers" className="font-display text-3xl text-parchment">Quick answers</h2>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {faq.map(({ q, a }) => (
            <div key={q} className="parchment rounded-lg p-5">
              <dt className="font-display text-xl">{q}</dt>
              <dd className="mt-1 leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="work" className="mx-auto mt-16 max-w-5xl">
        <h2 id="work" className="font-display text-3xl text-parchment">Selected work</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.slug} className="parchment rounded-lg p-5">
              <p className="text-xs uppercase tracking-[0.25em] opacity-70">{p.category} · {p.year}</p>
              <h3 className="mt-1 font-display text-2xl">{p.title}</h3>
              <p className="mt-1 leading-relaxed">{p.summary}</p>
              <p className="mt-2 text-sm opacity-75">{p.stack.join(" · ")}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                <Link href={`/case-studies/${p.slug}`} className="underline underline-offset-4">Details</Link>
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="underline underline-offset-4">{l.label} ↗</a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="skills" className="mx-auto mt-16 max-w-5xl">
        <h2 id="skills" className="font-display text-3xl text-parchment">Tools I reach for</h2>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {Object.entries(profile.skills).map(([group, items]) => (
            <div key={group}>
              <dt className="text-sm uppercase tracking-[0.25em] text-glow">{group}</dt>
              <dd className="mt-1 text-mist/90">{items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="path" className="mx-auto mt-16 max-w-5xl">
        <h2 id="path" className="font-display text-3xl text-parchment">The path so far</h2>
        <ol className="mt-6 space-y-4 border-l border-glow/30 pl-6">
          {[...history].reverse().map((h) => (
            <li key={h.title}>
              <p className="text-sm uppercase tracking-[0.25em] text-glow">{h.year}</p>
              <p className="font-display text-xl text-parchment">{h.title}</p>
              <p className="text-mist/85">{h.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="contact" className="mx-auto mt-16 max-w-5xl">
        <h2 id="contact" className="font-display text-3xl text-parchment">Say hello</h2>
        <p className="mt-2 text-lg">
          <a href={`mailto:${profile.email}`} className="text-glow underline underline-offset-4">{profile.email}</a>
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="ml-4 underline underline-offset-4 hover:text-glow">{s.label}</a>
          ))}
        </p>
      </section>
    </div>
  );
}
