import Spread from "@/components/book/Spread";
import { Label, Lace, Scrap, Washi } from "@/components/book/Decor";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import { art, photos } from "@/lib/assets";
import { history } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("journey");
export const metadata = pageMeta({ title: def.title, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;
const stubs = ["#4f9fb8", "#c98a5a", "#7a9a5e", "#b0412a", "#7a4f9a"];

// Each step of the path is a ticket, oldest first.
function Tickets({ from, to }: { from: number; to: number }) {
  return (
    <ol className="flex flex-col" style={{ gap: u(2.6) }}>
      {history.slice(from, to).map((h, i) => (
        <li key={h.title} className="ticket" style={{ ["--stub" as string]: stubs[(from + i) % stubs.length], rotate: `${(from + i) % 2 ? 0.8 : -0.8}deg` }}>
          <span className="ticket-stub">{h.year}</span>
          <div className="ticket-body">
            <h3>{h.title}</h3>
            <p>{h.detail}</p>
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
            <h1 id="journey-title" className="page-title" style={{ marginTop: u(1.5) }}>
              Journey
            </h1>
            <div style={{ marginTop: u(4) }}>
              <Tickets from={0} to={3} />
            </div>
          </div>
          <Sticker {...art.stamp} x="80%" y="86%" w={12} r={8} d={0.4} n={{ hide: true }} />
        </>
      }
      right={
        <>
          <div className="page-inner">
            <Tickets from={3} to={history.length} />
          </div>
          <Lace x="4%" y="50%" w={92} h={4.5} r={-1} n={{ y: "61%" }} />
          <Washi x="38%" y="54%" w={18} r={-12} pattern="dots" tone="lilac" n={{ y: "65%" }} />
          <Polaroid {...photos.palms} x="8%" y="54%" w={36} r={-5} d={0.35} caption="always near the sea" n={{ y: "65%" }} />
          <Sticker {...art.lighthouse} x="85%" y="45%" w={14} r={6} d={0.6} n={{ hide: true }} />
          <Sticker {...art.wave} x="74%" y="78%" w={22} r={-4} d={0.7} drift={7} />
          <Polaroid {...photos.dusk} x="52%" y="58%" w={34} r={6} d={0.5} caption="dusk, again" tape="#bcd3ec" n={{ y: "68%" }} />
        </>
      }
    />
  );
}
