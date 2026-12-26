import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import CutoutName from "@/components/book/CutoutName";
import SectionTabs, { type Section } from "@/components/book/SectionTabs";
import WriteToMe from "@/components/book/WriteToMe";
import ShoreWash from "@/components/beach/ShoreWash";
import WaveSound from "@/components/beach/WaveSound";
import { Bow, Doodle, Label, PaperClip, Washi } from "@/components/book/Decor";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import JsonLd from "@/components/seo/JsonLd";
import { art, photos } from "@/lib/assets";
import { faq, history, profile, services } from "@/lib/content";
import { categories, projectsIn } from "@/lib/projects";
import { faqLd, pageMeta } from "@/lib/seo";

export const metadata = pageMeta({ title: "Work, skills and experience on one page", description: `${profile.name}'s projects, skills, experience and quick answers on one page: a full-stack and AI developer in ${profile.location}.`, path: "/shortcut" });

// The same content as the scrapbook, readable in about a minute and no 3D
// needed: loose scrapbook pages laid on the painted beach, one per section.

const stubs = ["#4f9fb8", "#c98a5a", "#7a9a5e", "#b0412a", "#7a4f9a"];
const noteColours = ["#fff3b8", "#dcebf7", "#f9dcd3", "#dfeed8", "#efe3f6"];
const sections: Section[] = [
  { id: "hello", label: "Hello", tone: "#f2c6b8" },
  { id: "hire", label: "Hire me", tone: "#8fc7cf" },
  { id: "answers", label: "Quick answers", tone: "#fff3b8" },
  { id: "work", label: "Work", tone: "#a9c9e4" },
  { id: "tools", label: "Tools", tone: "#bfdcc8" },
  { id: "path", label: "Path so far", tone: "#d6c6e6" },
  { id: "say-hi", label: "Say hi", tone: "#f4b9a0" },
];
const vars = (v: Record<string, string | number>) => v as CSSProperties;

// A painted prop lying on the sand beside the pages (wide screens only).
function Prop({ img, style }: { img: { src: string; width: number; height: number }; style: Record<string, string> }) {
  return (
    <span className="shore-prop" style={vars(style)} aria-hidden>
      <Image src={img.src} alt="" width={img.width} height={img.height} sizes="16vw" />
    </span>
  );
}

export default function ShortcutPage() {
  return (
    <div className="shore-page">
      <ShoreWash />
      <a href="#main" className="sr-only-focusable pill fixed left-3 top-3 z-50">
        Skip to content
      </a>

      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-2 px-[max(12px,env(safe-area-inset-left))] pt-[max(10px,env(safe-area-inset-top))] sm:px-6">
        <Link href="/" className="pointer-events-auto pill font-display font-semibold" aria-label={`${profile.name}, open the scrapbook`}>
          {profile.name}
        </Link>
        <nav aria-label="Quick links" className="pointer-events-auto flex gap-2">
          <a href={profile.resume} className="pill">
            Resume
          </a>
          <WaveSound />
          <Link href="/" className="pill hidden sm:inline-flex">
            Open the scrapbook
          </Link>
        </nav>
      </header>

      <SectionTabs sections={sections} />

      <main id="main" className="mx-auto max-w-[940px] px-3 pb-16 pt-[clamp(150px,30vh,300px)] sm:px-8">
        {/* Sand props on wide screens, at the page they sit beside. */}
        <Prop img={art.hatCutout} style={{ "--w": "190px", "--r": "-12deg", left: "-290px", top: "520px", "--bd": "11s" }} />
        <Prop img={art.scallopCutout} style={{ "--w": "80px", "--r": "18deg", right: "-170px", top: "980px", "--bd": "8s", "--bdl": "-3s" }} />
        <Prop img={art.bagCutout} style={{ "--w": "240px", "--r": "-40deg", right: "-330px", top: "1900px", "--bd": "13s", "--bdl": "-6s" }} />
        <Prop img={art.conchCutout} style={{ "--w": "120px", "--r": "-22deg", left: "-220px", top: "2800px", "--bd": "10s", "--bdl": "-2s" }} />
        <Prop img={art.seagull} style={{ "--w": "100px", left: "-200px", top: "3700px", "--bd": "7s", "--bdl": "-4s" }} />

        {/* Hello */}
        <article id="hello" aria-labelledby="hello-title" className="loose paper-wash scroll-mt-24" style={vars({ "--tilt": "-0.6deg" })}>
          <Label x="5%" y="-1.6%" r={-5} size={3} tone="black">
            Hello!
          </Label>
          <Washi x="74%" y="-1.2%" w={20} r={7} pattern="waves" tone="sea" />
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-start">
            <div>
              <p className="kicker">Field notes · {profile.location}</p>
              <CutoutName id="hello-title" name={profile.name} className="page-title mt-4" />
              <p className="mt-3 font-display text-2xl font-semibold">{profile.role}</p>
              <p className="page-lede mt-5">{profile.summary}</p>
              <p className="page-text mt-4">{profile.intro}</p>
              <ul className="mt-6 flex flex-wrap gap-2" aria-label="What I do">
                {profile.disciplines.map((d) => (
                  <li key={d} className="chip">
                    {d}
                  </li>
                ))}
              </ul>
              <p className="hand mt-6 text-2xl">{profile.notes.currently}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href="#work" className="page-pill">
                  See my work
                </a>
                <a href="#hire" className="page-pill">
                  Hire me
                </a>
              </div>
            </div>
            <figure className="relative mx-auto w-[min(250px,62vw)] rotate-[3deg] md:mt-10 md:w-[clamp(200px,28cqi,270px)]">
              <span className="polaroid">
                <Image src={art.meBeachPhoto.src} alt={`${profile.name} on the beach`} width={art.meBeachPhoto.width} height={art.meBeachPhoto.height} sizes="(max-width: 767px) 62vw, 270px" className="aspect-[4/5] object-cover" priority />
                <figcaption>salt &amp; sun</figcaption>
                <span className="tape" style={{ left: "30%", top: "-4%", width: "40%", rotate: "-5deg", ["--tape" as string]: "#bcd3ec" }} />
              </span>
            </figure>
          </div>
          <Sticker {...art.starfish} x="86%" y="calc(100% - 14 * var(--u))" w={10} r={14} d={0.3} n={{ hide: true }} />
          <Sticker {...art.meSketchSitting} x="calc(100% - 13 * var(--u))" y="calc(100% - 20 * var(--u))" w={12} d={0.5} n={{ hide: true }} />
        </article>

        {/* Hire me */}
        <section id="hire" aria-labelledby="hire-title" className="loose paper-cream scroll-mt-24" style={vars({ "--tilt": "-0.4deg", "--shift": "-8px" })}>
          <Washi x="8%" y="-1.4%" w={20} r={-5} pattern="gingham" tone="sea" />
          <h2 id="hire-title" className="page-title" style={vars({ "--hl": "#8fc7cf" })}>
            Hire me
          </h2>
          <p className="page-lede mt-4">I&rsquo;m open to full-time roles and freelance projects.</p>
          <dl className="mt-8 grid gap-7 sm:grid-cols-2">
            {services.map((s) => (
              <div key={s.role}>
                <dt className="font-display text-xl font-bold">{s.role}</dt>
                <dd className="page-text mt-1">{s.text}</dd>
              </div>
            ))}
          </dl>
          <a href="/hire" className="page-pill mt-8 inline-flex">
            See the work behind each one
          </a>
        </section>

        {/* Quick answers */}
        <JsonLd data={faqLd()} />
        <section id="answers" aria-labelledby="answers-title" className="loose paper-lined holes scroll-mt-24" style={vars({ "--tilt": "0.5deg", "--shift": "14px" })}>
          <PaperClip x="88%" y="-1.2%" w={4} r={6} />
          <h2 id="answers-title" className="page-title" style={vars({ "--hl": "#fff3b8" })}>
            Quick answers
          </h2>
          <p className="hand mt-2 text-2xl">the short version, if you&apos;re in a hurry</p>
          <dl className="mt-8 grid gap-5 sm:grid-cols-2">
            {faq.map(({ q, a }, i) => (
              <div key={q} className="note" style={vars({ "--note": noteColours[i % noteColours.length], "--r": `${i % 2 ? 1.2 : -1}deg` })}>
                <dt>{q}</dt>
                <dd>{a}</dd>
              </div>
            ))}
          </dl>
          <Sticker {...art.jellyfish} x="calc(100% - 9 * var(--u))" y="calc(100% - 16 * var(--u))" w={9} r={-8} d={0.3} n={{ hide: true }} />
        </section>

        {/* Selected work */}
        <section id="work" aria-labelledby="work-title" className="loose paper-kraft scroll-mt-24" style={vars({ "--tilt": "-0.4deg", "--shift": "-10px" })}>
          <Washi x="3%" y="-1%" w={18} r={-8} pattern="dots" tone="peach" />
          <Washi x="80%" y="-1%" w={18} r={6} pattern="stripes" tone="blue" />
          <h2 id="work-title" className="page-title" style={vars({ "--hl": "#a9c9e4" })}>
            Selected work
          </h2>
          {categories.map((c) => (
            <div key={c.id} className="mt-10">
              <h3 className="font-display text-2xl font-bold" style={{ color: "#5a3a22" }}>
                {c.title}
              </h3>
              <ul className="mt-6 grid gap-6 sm:grid-cols-2">
                {projectsIn(c.id).map((p, i) => (
                  <li key={p.slug} className="postcard sm:only:col-span-2" style={vars({ "--r": `${[-1.4, 1.1, 0.8, -1][i % 4]}deg` })}>
                    <span className="stamp" style={{ color: c.ink }}>
                      {p.year}
                    </span>
                    <h4>{p.title}</h4>
                    <p>{p.summary}</p>
                    <p className="opacity-75">{p.stack.join(", ")}</p>
                    <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-sm font-semibold">
                      {/* Plain links: a project only opens as a sheet from inside the book. */}
                      <a href={`/case-studies/${p.slug}`} className="link-ink">
                        See the whole project
                        <span className="sr-only">: {p.title}</span>
                      </a>
                      {p.links.map((l) => (
                        <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="link-ink">
                          {l.label} ↗
                        </a>
                      ))}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>

        {/* Tools */}
        <section id="tools" aria-labelledby="tools-title" className="loose paper-grid scroll-mt-24" style={vars({ "--tilt": "0.7deg", "--shift": "12px" })}>
          <Washi x="40%" y="-1.4%" w={22} r={-3} pattern="gingham" tone="mint" />
          <h2 id="tools-title" className="page-title" style={vars({ "--hl": "#bfdcc8" })}>
            Tools I reach for
          </h2>
          <dl className="mt-8 grid gap-7 sm:grid-cols-2">
            {Object.entries(profile.skills).map(([group, items]) => (
              <div key={group}>
                <dt>
                  <span className="dymo dymo-cream text-xs">{group}</span>
                </dt>
                <dd className="mt-3 flex flex-wrap gap-2">
                  {items.map((s) => (
                    <span key={s} className="chip">
                      {s}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
          <Sticker {...art.lighthouse} x="calc(100% - 11 * var(--u))" y="-5%" w={10} r={8} d={0.3} n={{ hide: true }} />
        </section>

        {/* The path so far */}
        <section id="path" aria-labelledby="path-title" className="loose paper-cream scroll-mt-24" style={vars({ "--tilt": "-0.5deg", "--shift": "-14px" })}>
          <Label x="6%" y="-1%" r={-3} size={2.4} tone="blue">
            Boarding passes
          </Label>
          <div className="grid gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <h2 id="path-title" className="page-title" style={vars({ "--hl": "#d6c6e6" })}>
                The path so far
              </h2>
              <ol className="mt-8 flex flex-col gap-4">
                {[...history].reverse().map((h, i) => (
                  <li key={h.title} className="ticket" style={vars({ "--stub": stubs[(history.length - 1 - i) % stubs.length], rotate: `${i % 2 ? 0.6 : -0.6}deg` })}>
                    <span className="ticket-stub">{h.year}</span>
                    <div className="ticket-body">
                      <h3>{h.title}</h3>
                      {h.job ? (
                        <>
                          <p className="opacity-75">
                            {h.job.start} to {h.job.end}, {h.job.place}
                          </p>
                          <ul className="ticket-list">
                            {h.job.did.map((x) => (
                              <li key={x.title}>{x.text}</li>
                            ))}
                          </ul>
                        </>
                      ) : (
                        <p>{h.detail}</p>
                      )}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative hidden w-[clamp(170px,24cqi,220px)] md:block">
              <Polaroid {...photos.palms} x="0%" y="40px" w={23} r={4} caption="always near the sea" tape="#d6c6e6" />
              <Polaroid {...photos.dusk} x="6%" y="360px" w={21} r={-5} d={0.2} caption="dusk again" tape="#bcd3ec" />
            </div>
          </div>
          <Sticker {...art.turtle} x="calc(100% - 12 * var(--u))" y="calc(100% - 12 * var(--u))" w={11} r={-12} d={0.3} n={{ hide: true }} />
        </section>

        {/* Say hi: the back of a postcard */}
        <section id="say-hi" aria-labelledby="say-hi-title" className="loose paper-wash scroll-mt-24" style={vars({ "--tilt": "0.4deg" })}>
          <div className="grid gap-10 md:grid-cols-[1fr_1px_1.1fr]">
            <div>
              <p className="kicker">A postcard back</p>
              <h2 id="say-hi-title" className="page-title mt-2" style={vars({ "--hl": "#8fc7cf" })}>
                Say hi
              </h2>
              <p className="page-lede mt-4">Have an idea, a role or a question? Write to me.</p>
              <a href={`mailto:${profile.email}`} className="hand mt-6 inline-block break-all text-3xl underline decoration-2 underline-offset-4">
                {profile.email}
              </a>
              <p className="page-text mt-3">Based in {profile.location}.</p>
              <nav aria-label="Elsewhere" className="mt-6 flex flex-wrap gap-3">
                <a href={profile.resume} className="page-pill">
                  Resume (PDF)
                </a>
                {profile.socials.map((s) => (
                  <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="page-pill">
                    {s.label} ↗
                  </a>
                ))}
                <Link href="/" className="page-pill">
                  Open the scrapbook
                </Link>
              </nav>
            </div>
            <span aria-hidden className="hidden bg-navy/20 md:block" />
            <div className="relative">
              <Sticker {...art.stamp} x="calc(100% - 10 * var(--u))" y="-6%" w={10} r={8} d={0.2} z={2} n={{ hide: true }} />
              <WriteToMe email={profile.email} />
              <Bow x="calc(100% - 7 * var(--u))" y="calc(100% - 5 * var(--u))" w={9} r={-14} z={2} n={{ hide: true }} />
            </div>
          </div>
          <Doodle kind="waves" x="4%" y="calc(100% - 9 * var(--u))" w={10} n={{ hide: true }} />
        </section>

        <p className="mt-14 text-center text-sm text-navy/80">
          <span className="rounded-full bg-paper/80 px-4 py-2 backdrop-blur-sm">
            Prefer pages you can turn?{" "}
            <Link href="/" className="link-ink font-semibold">
              Open the scrapbook
            </Link>
          </span>
        </p>
      </main>
    </div>
  );
}
