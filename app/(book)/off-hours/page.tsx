import Spread from "@/components/book/Spread";
import { Bow, Doodle, Label, Lace, Scrap } from "@/components/book/Decor";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import { art, photos } from "@/lib/assets";
import { profile } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("off-hours");
export const metadata = pageMeta({ title: def.title, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;

export default function OffHoursSpread() {
  return (
    <Spread
      id="off-hours"
      papers={["kraft", "dots"]}
      left={
        <>
          <Scrap paper="cream" x="4%" y="4%" w={92} h={50} r={-1} seed={23} jag={2} />
          <Lace x="-2%" y="46%" w={104} h={5} />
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
          <Bow x="2%" y="49%" w={13} r={-18} z={3} />
          <Doodle kind="sun" x="86%" y="52%" w={8} tone="#fff4dc" />
          <Polaroid {...photos.tinySun} x="52%" y="57%" w={36} r={5} d={0.45} caption="a tiny sun" tape="#f2c6b8" />
        </>
      }
      right={
        <>
          <Scrap paper="kraft" x="-2%" y="80%" w={52} h={30} seed={41} edges="tr" jag={3} />
          <Label x="9%" y="49%" r={-3} tone="red">
            Off the clock
          </Label>
          <Doodle kind="heart" x="40%" y="52%" w={6} tone="#c0574a" />
          <Polaroid {...photos.sky} x="8%" y="6%" w={36} r={-6} d={0.3} caption="evening sky" tape="#dccbe3" />
          <Polaroid {...photos.waves} x="48%" y="10%" w={44} r={4} d={0.4} caption="the good kind of noise" />
          <Polaroid {...photos.daisyBag} x="50%" y="54%" w={36} r={-3} d={0.55} caption="daisies, always" tape="#f6dc8f" />
          <Sticker {...art.turtle} x="14%" y="58%" w={24} r={-20} d={0.6} drift={7} />
          <Sticker {...art.shells} x="6%" y="84%" w={21} r={4} d={0.7} />
        </>
      }
    />
  );
}
