import Image from "next/image";
import type { CSSProperties } from "react";
import { art } from "@/lib/assets";

// Things lying on the sand around the book, cut out with a white border like
// the stickers inside. Each one shuffles a little now and then (prop-nudge). Left-hand props are anchored by their right edge a gap
// away from the book (and right-hand ones by their left edge), and never grow
// wider than the sand that's left (--side), so they can't overlap the book on
// any screen. Hidden where there's no room.
type Img = { src: string; width: number; height: number };
type Prop = { img: Img; style: CSSProperties; className?: string };

const middle = (dy: string) => `calc(var(--top) + (100dvh - var(--top) - var(--bottom)) / 2 + ${dy})`;
const leftOf = (gap: string) => ({ right: `calc(50% + var(--pw) + ${gap})`, ["--gap" as string]: gap });
const rightOf = (gap: string) => ({ left: `calc(50% + var(--pw) + ${gap})`, ["--gap" as string]: gap });

const props: Prop[] = [
  // Hat up high and close to the book.
  { img: art.hatCutout, className: "prop-side", style: { ...leftOf("clamp(28px, calc(var(--side) * 0.1), 70px)"), ["--w" as string]: "clamp(120px, 12vw, 230px)", top: middle("calc(var(--ph) * -0.5)"), ["--r" as string]: "11deg", ["--bd" as string]: "11s", ["--bdl" as string]: "-2s" } },
  // The bag lies tipped over in the bottom-left corner, about 45° anticlockwise.
  { img: art.bagCutout, className: "prop-corner", style: { left: "calc(var(--side) * -0.42)", bottom: "calc(var(--bottom) - 2vh)", ["--w" as string]: "clamp(200px, 20vw, 400px)", ["--r" as string]: "-45deg", ["--bd" as string]: "13s", ["--bdl" as string]: "-7s" } },
  { img: art.scallopCutout, className: "prop-side", style: { ...leftOf("clamp(24px, calc(var(--side) * 0.08), 60px)"), ["--w" as string]: "clamp(50px, 4.4vw, 86px)", top: middle("calc(var(--ph) * 0.02)"), ["--r" as string]: "-18deg", ["--bd" as string]: "8s", ["--bdl" as string]: "-5s" } },
  { img: art.conchCutout, className: "prop-side", style: { ...rightOf("clamp(60px, calc(var(--side) * 0.16), 120px)"), ["--w" as string]: "clamp(70px, 6vw, 120px)", top: middle("calc(var(--ph) * 0.3)"), ["--r" as string]: "24deg", ["--bd" as string]: "10s", ["--bdl" as string]: "-3s" } },
  { img: art.seagull, className: "prop-side gull", style: { ...rightOf("clamp(70px, calc(var(--side) * 0.3), 260px)"), ["--w" as string]: "clamp(70px, 6.5vw, 130px)", top: middle("calc(var(--ph) * -0.24)"), ["--bd" as string]: "7s", ["--bdl" as string]: "-1s" } },
  { img: art.scallopCutout, className: "prop-extra", style: { ...rightOf("clamp(200px, calc(var(--side) * 0.55), 520px)"), ["--w" as string]: "72px", top: middle("calc(var(--ph) * 0.42)"), ["--r" as string]: "40deg", ["--bd" as string]: "12s", ["--bdl" as string]: "-9s" } },
  { img: art.conchCutout, className: "prop-extra", style: { ...leftOf("clamp(240px, calc(var(--side) * 0.62), 600px)"), ["--w" as string]: "96px", top: middle("calc(var(--ph) * -0.3)"), ["--r" as string]: "-30deg", ["--bd" as string]: "9s", ["--bdl" as string]: "-4s" } },
];

export default function SandProps() {
  return (
    <div className="props" aria-hidden>
      {props.map((p, i) => (
        <div key={i} className={`prop ${p.className ?? ""}`} style={p.style}>
          <Image src={p.img.src} alt="" width={p.img.width} height={p.img.height} sizes="20vw" />
        </div>
      ))}
    </div>
  );
}
