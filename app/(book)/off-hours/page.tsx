import Spread from "@/components/book/Spread";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import { art, photos } from "@/lib/assets";
import { profile } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";
import { tornPolygon } from "@/lib/torn";

const def = spreadById("off-hours");
export const metadata = pageMeta({ title: def.title, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;

export default function OffHoursSpread() {
  return (
    <Spread
      id="off-hours"
      left={
        <>
          <div className="page-inner">
            <p className="kicker">Outside work</p>
            <h1 id="off-hours-title" className="page-title" style={{ marginTop: u(1.5) }}>
              Off-hours
            </h1>
            <p className="page-lede" style={{ marginTop: u(2), maxWidth: u(78) }}>
              {profile.bio[2]}
            </p>
          </div>
          <Polaroid {...photos.cat} x="6%" y="52%" w={40} r={-4} d={0.3} caption="the chair is taken" />
          <Polaroid {...photos.tinySun} x="52%" y="57%" w={36} r={5} d={0.45} caption="a tiny sun" tape="#f2c6b8" />
        </>
      }
      right={
        <>
          <div aria-hidden className="kraft absolute" style={{ left: "-2%", bottom: "-2%", width: u(50), height: u(24), clipPath: tornPolygon(41, { edges: "tr", jag: 3 }) }} />
          <Polaroid {...photos.sky} x="8%" y="6%" w={36} r={-6} d={0.3} caption="evening sky" tape="#dccbe3" />
          <Polaroid {...photos.waves} x="48%" y="10%" w={44} r={4} d={0.4} caption="the good kind of noise" />
          <Polaroid {...photos.daisyBag} x="50%" y="54%" w={36} r={-3} d={0.55} caption="daisies, always" tape="#f6dc8f" />
          <Sticker {...art.scallop} x="14%" y="64%" w={16} r={-18} d={0.6} />
          <Sticker {...art.conch} x="20%" y="80%" w={20} r={12} d={0.7} />
        </>
      }
    />
  );
}
