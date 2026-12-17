import Link from "next/link";
import JsonLd from "@/components/seo/JsonLd";
import { faq, history, profile, projects } from "@/lib/content";
import { faqLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Everything on one page", description: `${profile.summary} Work, skills, experience and quick answers on one page.`, path: "/shortcut" });

// The "shortcut" path: the same content, readable in about a minute, no 3D required.
export default function ShortcutPage() {
  return (
    <div className="sand-page min-h-screen px-4 pb-20 sm:px-6">
      <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 py-6 text-sm">
        <Link href="/" className="font-display text-xl font-semibold">{profile.name}</Link>
        <div className="flex flex-wrap gap-4">
          <a href={profile.resume} className="link-ink">Resume</a>
          <a href={`mailto:${profile.email}`} className="link-ink">Contact</a>
          <Link href="/" className="link-ink font-semibold text-rust">Open the scrapbook →</Link>
        </div>
      </nav>

      <header className="paper-card mx-auto max-w-5xl p-6 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-rust">{profile.disciplines.join(" · ")}</p>
        <h1 className="mt-3 font-display text-5xl font-bold sm:text-7xl">{profile.name}</h1>
        <p className="mt-2 font-display text-2xl italic">{profile.role}</p>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed">{profile.summary}</p>
        <p className="mt-3 max-w-2xl text-lg leading-relaxed">{profile.intro}</p>
      </header>

      <JsonLd data={faqLd()} />
      <section aria-labelledby="answers" className="mx-auto mt-14 max-w-5xl">
        <h2 id="answers" className="font-display text-3xl font-semibold">Quick answers</h2>
        <dl className="mt-6 grid gap-4 sm:grid-cols-2">
          {faq.map(({ q, a }) => (
            <div key={q} className="paper-card p-5">
              <dt className="font-display text-xl font-semibold">{q}</dt>
              <dd className="mt-1 leading-relaxed">{a}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="work" className="mx-auto mt-14 max-w-5xl">
        <h2 id="work" className="font-display text-3xl font-semibold">Selected work</h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.slug} className="paper-card p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rust">{p.category} · {p.year}</p>
              <h3 className="mt-1 font-display text-2xl font-semibold">{p.title}</h3>
              <p className="mt-1 leading-relaxed">{p.summary}</p>
              <p className="mt-2 text-sm opacity-75">{p.stack.join(" · ")}</p>
              <div className="mt-3 flex flex-wrap gap-3 text-sm">
                <Link href={`/case-studies/${p.slug}`} className="link-ink">Details</Link>
                {p.links.map((l) => (
                  <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link-ink">{l.label} ↗</a>
                ))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="skills" className="mx-auto mt-14 max-w-5xl">
        <h2 id="skills" className="font-display text-3xl font-semibold">Tools I reach for</h2>
        <dl className="paper-card mt-6 grid gap-5 p-6 sm:grid-cols-2">
          {Object.entries(profile.skills).map(([group, items]) => (
            <div key={group}>
              <dt className="text-xs font-semibold uppercase tracking-[0.25em] text-rust">{group}</dt>
              <dd className="mt-1">{items.join(" · ")}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="path" className="mx-auto mt-14 max-w-5xl">
        <h2 id="path" className="font-display text-3xl font-semibold">The path so far</h2>
        <ol className="paper-card mt-6 space-y-5 p-6 sm:p-8">
          {[...history].reverse().map((h) => (
            <li key={h.title} className="border-l-2 border-sea/50 pl-5">
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-rust">{h.year}</p>
              <p className="font-display text-xl font-semibold">{h.title}</p>
              <p className="leading-relaxed">{h.detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="contact" className="mx-auto mt-14 max-w-5xl">
        <h2 id="contact" className="font-display text-3xl font-semibold">Say hello</h2>
        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-lg">
          <a href={`mailto:${profile.email}`} className="link-ink font-semibold text-rust">{profile.email}</a>
          {profile.socials.map((s) => (
            <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="link-ink">{s.label}</a>
          ))}
        </p>
      </section>
    </div>
  );
}
