import Link from "next/link";
import Spread from "@/components/book/Spread";
import { Doodle, Label, PaperClip, Tag, Washi } from "@/components/book/Decor";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import { art, photos } from "@/lib/assets";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("process");
export const metadata = pageMeta({ title: def.seoTitle, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;

// One project, SmartCook, told as journal steps (from its case study).
const stepsLeft = [
  { n: "1", h: "Ask", p: "“What do we cook tonight?” The same question, every evening, in every busy home." },
  { n: "2", h: "Listen", p: "Two surveys, one for homeowners and one for cooks, run out loud for cooks because text-heavy apps fail them." },
  { n: "3", h: "Cut", p: "Ten feature ideas became one hero: a hands-free, voice-first Cook Mode in the cook's own language." },
];
const stepsRight = [
  { n: "4", h: "Spec and design", p: "A PRD, a technical spec and hi-fi screens for both roles, in one visual system." },
  { n: "5", h: "Plan the build", p: "A first version, a phased roadmap and a business model, with a clear line between now and not yet." },
];

function Steps({ items }: { items: typeof stepsLeft }) {
  return (
    <ol className="flex flex-col" style={{ gap: u(3.4) }}>
      {items.map((s) => (
        <li key={s.n} className="step">
          <span className="step-n" aria-hidden>
            {s.n}
          </span>
          <div>
            <h3>{s.h}</h3>
            <p>{s.p}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function ProcessSpread() {
  return (
    <Spread
      id="process"
      papers={["lined", "grid"]}
      left={
        <>
          <Washi x="-11%" y="0%" w={24} r={-32} pattern="stripes" tone="peach" n={{ hide: true }} />
          <Label x="70%" y="2%" r={6} tone="red">
            Journal
          </Label>
          <Doodle kind="star" x="54%" y="91%" w={5} tone="#b0412a" n={{ hide: true }} />
          <Sticker {...art.yarrow} x="82%" y="80%" w={13} r={-12} d={0.4} n={{ hide: true }} />
          <div className="page-inner ml-3 mt-3">
            <p className="kicker">One idea, the whole way</p>
            <h1 id="process-title" className="page-title" style={{ marginTop: u(1.5), ["--hl" as string]: "#bfdcc8" }}>
              How I work
            </h1>
            <p className="page-lede" style={{ marginTop: u(2), maxWidth: u(74) }}>
              Here is the path SmartCook, an AI kitchen OS, took from a question at dinner time to a designed, specced product.
            </p>
            <div style={{ marginTop: u(4.5) }}>
              <Steps items={stepsLeft} />
            </div>
          </div>
        </>
      }
      right={
        <>
          <Polaroid {...photos.footprints} x="61%" y="4%" w={33} r={5} d={0.3} caption="one step at a time" n={{ x: "67%", y: "3%", w: 30 }} />
          <PaperClip x="66%" y="1.5%" w={4} r={8} z={2} n={{ x: "72%", y: "0.5%" }} />
          <Doodle kind="birds" x="66%" y="64%" w={9} />
          <Tag x="60%" y="44%" r={5} n={{ hide: true }}>
            SmartCook
          </Tag>
          <div className="page-inner">
            <p className="hand text-xl">
              then…
            </p>
            <div style={{ marginTop: u(3), maxWidth: u(50) }}>
              <Steps items={stepsRight} />
            </div>
            <div className="flex flex-wrap items-center" style={{ marginTop: "auto", gap: u(5) }}>
              <p className="metric-stamp" aria-label="At Lucio AI: 400-page legal reviews went from 11 minutes to 12 seconds">
                <strong>11 min → 12 s</strong>
                <span>400-page legal review · Lucio AI</span>
              </p>
              <Link href="/case-studies/smartcook" className="page-pill">
                The full SmartCook story →
              </Link>
            </div>
          </div>
          <Sticker {...art.plane} x="76%" y="56%" w={12} r={18} d={0.6} drift={4.5} />
        </>
      }
    />
  );
}
