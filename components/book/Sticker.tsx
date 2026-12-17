import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";

// Something stuck onto a page. x/y are percentages of the page; w is in page
// units (--u, 1% of the page width), so it scales with the page on any screen.
// The drop-in and the idle drift are pure CSS (see .sticker in globals.css):
// they work without JavaScript and switch off for reduced motion.
export interface StickerProps {
  x: string;
  y: string;
  w: number;
  r?: number; // resting rotation, degrees
  d?: number; // drop-in delay, seconds
  drift?: number; // idle drift period, seconds
  src?: string;
  alt?: string;
  width?: number;
  height?: number;
  className?: string;
  children?: ReactNode;
  z?: number;
  unit?: string; // defaults to the page unit
}

export default function Sticker({ x, y, w, r = 0, d = 0, drift = 5.5, src, alt = "", width, height, className = "", children, z, unit = "var(--u)" }: StickerProps) {
  const style = {
    "--x": x,
    "--y": y,
    "--w": `calc(${w} * ${unit})`,
    "--r": `${r}deg`,
    "--d": `${d}s`,
    "--bd": `${drift}s`,
    "--bdl": `${-((d * 7.3) % drift)}s`,
    zIndex: z,
  } as CSSProperties;
  return (
    <div className={`sticker ${className}`} style={style} aria-hidden={alt ? undefined : true}>
      <span className="drift">
        {src && width && height ? <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 767px) 40vw, 20vw" /> : null}
        {children}
      </span>
    </div>
  );
}

// A photo in a white polaroid frame, stuck on with a strip of tape.
export function Polaroid({ x, y, w, r = 0, d = 0, src, alt, width, height, caption, tape = "#e8d6b8", priority }: { x: string; y: string; w: number; r?: number; d?: number; src: string; alt: string; width: number; height: number; caption?: string; tape?: string; priority?: boolean }) {
  const style = { "--x": x, "--y": y, "--w": `calc(${w} * var(--u))`, "--r": `${r}deg`, "--d": `${d}s`, "--bd": "7s", "--bdl": `${-((d * 5.1) % 7)}s` } as CSSProperties;
  return (
    <figure className="sticker" style={style}>
      <span className="drift">
        <span className="polaroid">
          <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 767px) 45vw, 18vw" priority={priority} />
          {caption ? <figcaption>{caption}</figcaption> : null}
          <span className="tape" style={{ left: "30%", top: "-4%", width: "40%", rotate: `${-r * 0.6 - 3}deg`, ["--tape" as string]: tape }} />
        </span>
      </span>
    </figure>
  );
}
