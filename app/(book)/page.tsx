import Image from "next/image";
import Link from "next/link";
import Spread from "@/components/book/Spread";
import { Doodle, Label, Lace, Scrap, Tag, Washi } from "@/components/book/Decor";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import { art } from "@/lib/assets";
import { profile } from "@/lib/content";
import { homeLd, pageMeta } from "@/lib/seo";
import { tornPolygon } from "@/lib/torn";

export const metadata = pageMeta({ description: profile.summary, path: "/" });

const chipTones = ["bg-[#dce8f5] text-[#1f3f6b]", "bg-[#f7dccd] text-[#7a3a1f]", "bg-[#e6dcef] text-[#4b3166]", "bg-[#dfe7d6] text-[#3a4d2a]"];
const u = (n: number) => `calc(${n} * var(--u))`;

// The opening spread. Everything readable here is real HTML, rendered on the
// server: the 3D book underneath is decoration.
export default function HelloSpread() {
  return (
    <Spread
      id="hello"
      ld={homeLd()}
      papers={["cream", "wash"]}
      left={
        <>
          <Scrap paper="stars" x="-3%" y="-2%" w={50} h={19} seed={3} edges="rb" jag={3} />
          <Scrap paper="kraft" x="5%" y="0%" w={30} h={11} r={-4} seed={5} />
          <Label x="9%" y="2%" r={-4} size={3.4} n={{ y: "1.5%" }}>
            Hello!
          </Label>
          <Washi x="50%" y="4%" w={20} r={9} pattern="waves" tone="sea" n={{ y: "1%" }} />
          <Doodle kind="sparkle" x="64%" y="24%" w={7} n={{ hide: true }} />
          <Doodle kind="birds" x="58%" y="86%" w={9} n={{ hide: true }} />
          <Sticker {...art.yarrow} x="78%" y="1%" w={16} r={10} d={0.25} n={{ hide: true }}>
            <span className="tape" style={{ left: "10%", top: "62%", width: "80%", rotate: "-24deg", ["--tape" as string]: "#e8d6b8" }} />
          </Sticker>
          <Sticker {...art.plane} x="76%" y="82%" w={13} r={-14} d={0.55} drift={4.5} n={{ hide: true }} />

          <div className="page-inner justify-center">
            <p className="kicker">Field notes · {profile.location}</p>
            <h1 id="hello-title" className="page-title hero-name" style={{ marginTop: u(2), ["--hl" as string]: "#f2c1a6" }}>
              Mana
              <br />
              Khare
            </h1>
            <p className="text-lg font-semibold text-navy" style={{ marginTop: u(3) }}>
              {profile.role}
            </p>
            <p className="page-lede" style={{ marginTop: u(1.5), maxWidth: u(80) }}>
              I take products from the first question to the thing that ships: product thinking, design, full-stack code and deployment.
            </p>
            <ul className="flex flex-wrap" style={{ marginTop: u(3), gap: u(1.6) }} aria-label="What I do">
              {profile.disciplines.map((d, i) => (
                <li key={d} className={`chip ${chipTones[i % chipTones.length]}`}>
                  {d}
                </li>
              ))}
            </ul>
            <p className="hello-aside hand text-xl" style={{ marginTop: u(3.5), maxWidth: u(70), rotate: "-2deg" }}>
              {profile.notes.currently} ↗
            </p>
            <nav aria-label="Start here" className="flex flex-wrap" style={{ marginTop: u(4), gap: u(2) }}>
              <Link href="/work" className="page-pill" scroll={false}>
                See my work →
              </Link>
              <Link href="/hire" className="page-pill" scroll={false}>
                Hire me
              </Link>
            </nav>
          </div>
        </>
      }
      right={
        <>
          <Scrap paper="kraft" x="56%" y="-2%" w={48} h={30} seed={11} edges="lb" jag={3} />
          <Scrap paper="grid" x="8%" y="6%" w={28} h={18} r={2} seed={13} />
          <Doodle kind="sun" x="40%" y="4%" w={8} tone="#c9822f" />

          {/* Real me, stepping out of a torn photo. The cut-out is the same frame
              as the photo, so inside the tear they line up exactly. */}
          <figure className="sticker" style={{ ["--x" as string]: "5%", ["--y" as string]: "13%", ["--w" as string]: u(64), ["--r" as string]: "-2deg", ["--d" as string]: "0.1s" }}>
            <span className="drift relative block" style={{ ["--bd" as string]: "8s", aspectRatio: "3 / 4" }}>
              <span aria-hidden className="absolute inset-0 bg-white" style={{ clipPath: tornPolygon(21, { box: [-3, 43, 103, 103], jag: 2.2, steps: 30 }) }} />
              <Image src={art.meBeachPhoto.src} alt="" fill sizes="(max-width: 767px) 60vw, 25vw" className="object-cover" style={{ clipPath: tornPolygon(22, { box: [0, 46, 100, 100], jag: 2, steps: 30 }) }} priority />
              <Image
                src={art.meCutoutFull.src}
                alt="Mana Khare smiling on the beach, hair blowing in the sea breeze"
                fill
                sizes="(max-width: 767px) 60vw, 25vw"
                className="object-cover"
                style={{ filter: "drop-shadow(3px 0 0 #fff) drop-shadow(-3px 0 0 #fff) drop-shadow(0 3px 0 #fff) drop-shadow(0 -3px 0 #fff) drop-shadow(2px 6px 6px rgba(60,40,20,.3))" }}
                priority
              />
            </span>
          </figure>

          <Polaroid {...art.sunsetCliff} alt="Sunset over the sea with palm trees, seen from a cliff" x="57%" y="6%" w={37} r={6} d={0.35} caption="my favourite hour" tape="#bcd3ec" />
          <Sticker {...art.bow} x="-2%" y="36%" w={13} r={-18} d={0.45} n={{ x: "3%" }} />
          <Lace x="7%" y="75%" w={40} h={5} r={-2} />
          <Sticker {...art.rose} x="74%" y="56%" w={18} r={12} d={0.5} drift={6} />
          <Sticker {...art.stamp} x="75%" y="82%" w={14} r={-7} d={0.65} drift={7} />
          <Sticker {...art.starfish} x="7%" y="82%" w={14} r={-12} d={0.7} />
          <Sticker {...art.jellyfish} x="57%" y="58%" w={13} r={-8} d={0.6} drift={8} />
          <Tag x="36%" y="86%" r={-4}>
            beach days ♡
          </Tag>
        </>
      }
      overlay={
        // Sketched me, sitting on the bottom edge of the book, legs over the side.
        <Sticker x="34%" y="83%" w={12} d={0.8} drift={6.5} unit="1cqi" className="sketch-me" n={{ x: "75%", y: "85%", w: 18 }}>
          <Image src={art.meSketchSitting.src} alt="" width={art.meSketchSitting.width} height={art.meSketchSitting.height} sizes="(max-width: 767px) 30vw, 12vw" className="waving" />
        </Sticker>
      }
    />
  );
}
