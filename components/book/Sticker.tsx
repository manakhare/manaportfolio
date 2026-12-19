import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import type { NotepadPlace } from "@/components/book/Decor";

// Something stuck onto a page. x/y are percentages of the page; w is in page
// units (--u, 1% of the page width), so it scales with the page on any screen.
// The drop-in and the idle drift are pure CSS (see .sticker in globals.css):
// they work without JavaScript and switch off for reduced motion.
export interface StickerProps {
  x: string;
  y?: string;
  b?: number; // instead of y: distance from the bottom edge, in page units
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
  n?: NotepadPlace; // position on the one-page notepad, if different
}

// Notepad overrides as CSS variables (read in the notepad media query).
const notepadVars = (n: NotepadPlace | undefined, unit = "var(--u)"): CSSProperties => ({
  ...(n?.x ? { ["--nx" as string]: n.x } : {}),
  ...(n?.y ? { ["--ny" as string]: n.y } : {}),
  ...(n?.b !== undefined ? { ["--nb" as string]: `calc(${n.b} * ${unit})` } : {}),
  ...(n?.w !== undefined ? { ["--nw" as string]: `calc(${n.w} * ${unit})` } : {}),
  ...(n?.hide ? { ["--nvis" as string]: "hidden" } : {}),
});

export default function Sticker({ x, y, b, w, r = 0, d = 0, drift = 5.5, src, alt = "", width, height, className = "", children, z, unit = "var(--u)", n }: StickerProps) {
  const style = {
    "--x": x,
    "--y": y ?? "auto",
    "--b": b === undefined ? "auto" : `calc(${b} * ${unit})`,
    "--w": `calc(${w} * ${unit})`,
    "--r": `${r}deg`,
    "--d": `${d}s`,
    "--bd": `${drift}s`,
    "--bdl": `${-((d * 7.3) % drift)}s`,
    zIndex: z,
    ...notepadVars(n, unit),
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
export function Polaroid({ x, y, b, w, r = 0, d = 0, src, alt, width, height, caption, tape = "#e8d6b8", priority, eager, n }: { x: string; y?: string; b?: number; w: number; r?: number; d?: number; src: string; alt: string; width: number; height: number; caption?: string; tape?: string; priority?: boolean; eager?: boolean; n?: NotepadPlace }) {
  const style = { "--x": x, "--y": y ?? "auto", "--b": b === undefined ? "auto" : `calc(${b} * var(--u))`, "--w": `calc(${w} * var(--u))`, "--r": `${r}deg`, "--d": `${d}s`, "--bd": "7s", "--bdl": `${-((d * 5.1) % 7)}s`, ...notepadVars(n) } as CSSProperties;
  return (
    <figure className="sticker" style={style}>
      <span className="drift">
        <span className="polaroid">
          <Image src={src} alt={alt} width={width} height={height} sizes="(max-width: 767px) 58vw, 24vw" priority={priority} loading={eager ? "eager" : undefined} />
          {caption ? <figcaption>{caption}</figcaption> : null}
          <span className="tape" style={{ left: "30%", top: "-4%", width: "40%", rotate: `${-r * 0.6 - 3}deg`, ["--tape" as string]: tape }} />
        </span>
      </span>
    </figure>
  );
}
