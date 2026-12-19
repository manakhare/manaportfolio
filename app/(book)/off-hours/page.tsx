import Spread from "@/components/book/Spread";
import { Bow, Doodle, Label, Scrap } from "@/components/book/Decor";
import PhotoArea from "@/components/book/PhotoArea";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import { art, photos } from "@/lib/assets";
import { profile } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("off-hours");
export const metadata = pageMeta({ title: def.title, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;
const fromRight = (n: number) => `calc(100% - ${n} * var(--u))`;

export default function OffHoursSpread() {
  return (
    <Spread
      id="off-hours"
      papers={["kraft", "dots"]}
      left={
        <>
          <Scrap paper="cream" x="4%" y="4%" w={92} h={50} r={-1} seed={23} jag={2} />
          <div className="page-inner">
            <p className="kicker">Outside work</p>
            <h1 id="off-hours-title" className="page-title" style={{ marginTop: u(1.5), ["--hl" as string]: "#f2c1a6" }}>
              Off-hours
            </h1>
            <p className="page-lede" style={{ marginTop: u(2), maxWidth: u(78) }}>
              {profile.bio[2]}
            </p>
            <PhotoArea need={64}>
              <Doodle kind="sun" x="78%" y="4%" w={10} tone="#fff4dc" />
              <Polaroid {...photos.cat} x="3%" y="4%" w={51} r={-4} d={0.3} caption="the chair is taken" />
              <Bow x="0%" y="0%" w={14} r={-18} z={3} />
              <Polaroid {...photos.tinySun} x="49%" b={2} w={48} r={4} d={0.45} caption="a tiny sun" tape="#f2c6b8" />
            </PhotoArea>
          </div>
        </>
      }
      right={
        <>
          <Scrap paper="kraft" x="-2%" y="80%" w={52} h={30} seed={41} edges="tr" jag={3} />
          <Label x="7%" y="52%" r={-3} tone="red">
            Off the clock
          </Label>
          <Doodle kind="heart" x="36%" y="57%" w={6} tone="#c0574a" />
          <Polaroid {...photos.sky} x="5%" y="4%" w={44} r={-5} d={0.3} caption="evening sky" tape="#dccbe3" n={{ y: "6%" }} />
          <Polaroid {...photos.waves} x={fromRight(51.5)} y="6%" w={48} r={4} d={0.4} caption="the good kind of noise" n={{ y: "9%" }} />
          <Polaroid {...photos.daisyBag} x={fromRight(54.5)} b={10} w={51} r={-3} d={0.55} caption="daisies, always" tape="#f6dc8f" n={{ b: 5 }} />
          <Sticker {...art.turtle} x="8%" y="60%" w={29} r={-20} d={0.6} drift={7} />
          <Sticker {...art.shells} x="7%" b={4} w={25} r={4} d={0.7} />
        </>
      }
    />
  );
}
