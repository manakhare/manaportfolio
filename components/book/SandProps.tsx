import Image from "next/image";
import type { CSSProperties } from "react";
import { art } from "@/lib/assets";

// Things lying on the sand around the book, cut out with a white border like
// the stickers inside. Left-hand props are anchored by their right edge a gap
// away from the book (and right-hand ones by their left edge), and never grow
// wider than the sand that's left (--side), so they can't overlap the book on
// any screen. Hidden where there's no room.
type Img = { src: string; width: number; height: number };
type Prop = { img: Img; style: CSSProperties; className?: string };

const middle = (dy: string) => `calc(var(--top) + (100dvh - var(--top) - var(--bottom)) / 2 + ${dy})`;
const leftOf = (gap: string) => ({ right: `calc(50% + var(--pw) + ${gap})`, ["--gap" as string]: gap });
const rightOf = (gap: string) => ({ left: `calc(50% + var(--pw) + ${gap})`, ["--gap" as string]: gap });

const props: Prop[] = [
  // Hat up high and close to the book; bag lower, further out, tipped over.
  { img: art.hatCutout, className: "prop-side", style: { ...leftOf("clamp(28px, calc(var(--side) * 0.1), 70px)"), ["--w" as string]: "clamp(120px, 12vw, 230px)", top: middle("calc(var(--ph) * -0.5)"), ["--r" as string]: "11deg", ["--bd" as string]: "9s" } },
  { img: art.bagCutout, className: "prop-side", style: { ...leftOf("clamp(70px, calc(var(--side) * 0.34), 330px)"), ["--w" as string]: "clamp(130px, 13vw, 250px)", top: middle("calc(var(--ph) * -0.02)"), ["--r" as string]: "-16deg", ["--bd" as string]: "11s" } },
  { img: art.scallopCutout, className: "prop-side", style: { ...leftOf("clamp(24px, calc(var(--side) * 0.08), 60px)"), ["--w" as string]: "clamp(50px, 4.4vw, 86px)", top: middle("calc(var(--ph) * 0.36)"), ["--r" as string]: "-18deg" } },
  { img: art.conchCutout, className: "prop-side", style: { ...rightOf("clamp(60px, calc(var(--side) * 0.16), 120px)"), ["--w" as string]: "clamp(70px, 6vw, 120px)", top: middle("calc(var(--ph) * 0.3)"), ["--r" as string]: "24deg" } },
  { img: art.seagull, className: "prop-side gull", style: { ...rightOf("clamp(70px, calc(var(--side) * 0.3), 260px)"), ["--w" as string]: "clamp(70px, 6.5vw, 130px)", top: middle("calc(var(--ph) * -0.24)") } },
  { img: art.scallopCutout, className: "prop-extra", style: { ...rightOf("clamp(200px, calc(var(--side) * 0.55), 520px)"), ["--w" as string]: "72px", top: middle("calc(var(--ph) * 0.42)"), ["--r" as string]: "40deg" } },
  { img: art.conchCutout, className: "prop-extra", style: { ...leftOf("clamp(240px, calc(var(--side) * 0.62), 600px)"), ["--w" as string]: "96px", top: middle("calc(var(--ph) * 0.36)"), ["--r" as string]: "-30deg" } },
];

export default function SandProps() {
  return (
    <div className="props" aria-hidden>
      {props.map((p, i) => (
        <div key={i} className={`prop ${p.className ?? ""}`} style={p.style}>
          <Image src={p.img.src} alt="" width={p.img.width} height={p.img.height} sizes="15vw" />
        </div>
      ))}
    </div>
  );
}
