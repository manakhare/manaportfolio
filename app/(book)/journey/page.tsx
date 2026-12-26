import Link from "next/link";
import Spread from "@/components/book/Spread";
import { Label, Scrap, Washi } from "@/components/book/Decor";
import PhotoArea from "@/components/book/PhotoArea";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import { art, photos } from "@/lib/assets";
import { history } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("journey");
export const metadata = pageMeta({ title: def.seoTitle, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;
const stubs = ["#4f9fb8", "#c98a5a", "#7a9a5e", "#b0412a", "#7a4f9a"];

// Each step of the path is a ticket, oldest first. A job's ticket opens its page
// (data-tear marks what the page grows out of).
function Tickets({ from, to }: { from: number; to: number }) {
  return (
    <ol className="flex flex-col" style={{ gap: u(2.6) }}>
      {history.slice(from, to).map((h, i) => (
        <li key={h.title} className="ticket" data-tear={h.job ? "" : undefined} style={{ ["--stub" as string]: stubs[(from + i) % stubs.length], ["--r" as string]: `${(from + i) % 2 ? 0.8 : -0.8}deg` }}>
          <span className="ticket-stub">{h.year}</span>
          <div className="ticket-body">
            <h3>
              {h.job ? (
                <Link href={`/journey/${h.job.slug}`} scroll={false}>
                  {h.title}
                </Link>
              ) : (
                h.title
              )}
            </h3>
            <p>
              {h.detail}
              {h.job ? <span className="ticket-more">read more</span> : null}
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function JourneySpread() {
  return (
    <Spread
      id="journey"
      papers={["cream", "wash"]}
      left={
        <>
          <Scrap paper="stars" x="74%" y="-2%" w={32} h={170} seed={17} edges="l" jag={5} />
          <Label x="52%" y="7%" r={-5} tone="cream" n={{ y: "0.5%" }}>
            Bon voyage
          </Label>
          <div className="page-inner">
            <p className="kicker">Boarding passes, so far</p>
            <h1 id="journey-title" className="page-title" style={{ marginTop: u(1.5), ["--hl" as string]: "#d6c6e6" }}>
              Journey
            </h1>
            <div style={{ marginTop: u(4) }}>
              <Tickets from={0} to={3} />
            </div>
            <PhotoArea need={40}>
              <Sticker {...art.lighthouse} x="7%" b={3} w={30} r={-5} d={0.4} />
              <Sticker {...art.wave} x="37%" b={2} w={34} r={-3} d={0.5} drift={7} />
              <Sticker {...art.stamp} x="75%" b={6} w={20} r={8} d={0.6} />
            </PhotoArea>
          </div>
        </>
      }
      right={
        <>
          <div className="page-inner">
            <Tickets from={3} to={history.length} />
            <PhotoArea need={70}>
              <Washi x="42%" y="5%" w={20} r={-12} pattern="dots" tone="lilac" />
              <Polaroid {...photos.palms} x="3%" y="2%" w={48} r={-4} d={0.35} caption="always near the sea" />
              <Polaroid {...photos.dusk} x="50%" b={2} w={47} r={4} d={0.5} caption="dusk, again" tape="#bcd3ec" />
            </PhotoArea>
          </div>
        </>
      }
    />
  );
}
