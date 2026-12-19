import type { CSSProperties, ReactNode } from "react";
import { tornPolygon } from "@/lib/torn";

// The scrapbook's craft drawer: washi tape, label-maker strips, luggage tags,
// lace, ribbon bows, torn paper scraps and little ink doodles. All drawn in
// CSS/SVG and sized in page units (--u), so they stay crisp and scale with the
// page on any screen. Purely decorative: hidden from assistive tech unless they
// carry words.

// n: where the piece goes on the one-page notepad (phones and portrait
// tablets), when the spread position would cover text there; hide drops it.
export type NotepadPlace = { x?: string; y?: string; b?: number; w?: number; hide?: boolean };
type Place = { x: string; y: string; w?: number; r?: number; z?: number; style?: CSSProperties; n?: NotepadPlace };
const u = (n: number) => `calc(${n} * var(--u))`;
const v = (name: string, value: string | undefined) => (value === undefined ? {} : { [name]: value });
const place = ({ x, y, w, r = 0, z, style, n }: Place): CSSProperties => ({
  ["--dx" as string]: x,
  ["--dy" as string]: y,
  ["--dw" as string]: w ? u(w) : "auto",
  ...v("--ndx", n?.x),
  ...v("--ndy", n?.y),
  ...v("--ndw", n?.w === undefined ? undefined : u(n.w)),
  ...v("--nvis", n?.hide ? "hidden" : undefined),
  rotate: `${r}deg`,
  zIndex: z,
  ...style,
});

export type WashiPattern = "stripes" | "dots" | "waves" | "gingham" | "plain";
const washiTones: Record<string, string> = { blue: "#a9c9e4", sea: "#8fc7cf", peach: "#f2c1a6", sand: "#e8d6b8", lilac: "#d6c6e6", mint: "#bfdcc8", navy: "#5f7ca6" };

export function Washi({ pattern = "stripes", tone = "blue", h = 4.6, ...p }: Place & { pattern?: WashiPattern; tone?: keyof typeof washiTones | string; h?: number }) {
  return <span aria-hidden className={`deco washi washi-${pattern}`} style={{ ...place(p), height: `max(12px, ${u(h)})`, ["--washi" as string]: washiTones[tone] ?? tone }} />;
}

// Embossed label-maker tape: white capitals pressed into black (or coloured) plastic.
export function Label({ children, tone = "black", size = 2.6, ...p }: Place & { children: ReactNode; tone?: "black" | "red" | "blue" | "cream"; size?: number }) {
  return (
    <span className={`deco dymo dymo-${tone}`} style={{ ...place(p), fontSize: `max(10px, ${u(size)})` }}>
      {children}
    </span>
  );
}

// A kraft luggage tag with an eyelet and a loop of string.
export function Tag({ children, ...p }: Place & { children: ReactNode }) {
  return (
    <span className="deco tag" style={place(p)}>
      <svg aria-hidden className="tag-string" viewBox="0 0 60 40" fill="none">
        <path d="M6 20 C 18 2, 38 4, 58 14 M6 20 C 20 34, 40 36, 56 30" stroke="#8b7255" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
      <span className="tag-text">{children}</span>
    </span>
  );
}

export function Lace({ h = 6, ...p }: Place & { h?: number }) {
  return <span aria-hidden className="deco lace" style={{ ...place(p), height: u(h) }} />;
}

// A torn scrap of patterned paper, optionally with something written on it.
export function Scrap({ paper = "wash", h, seed = 1, jag = 2.4, edges = "trbl", children, className = "", ...p }: Place & { paper?: string; h: number; seed?: number; jag?: number; edges?: string; children?: ReactNode; className?: string }) {
  return (
    <span aria-hidden={children ? undefined : true} className={`deco scrap paper-${paper} ${className}`} style={{ ...place(p), height: u(h), clipPath: tornPolygon(seed, { jag, edges }) }}>
      {children}
    </span>
  );
}

export function Bow({ tone = "#9cc0e0", ...p }: Place & { tone?: string }) {
  return (
    <svg aria-hidden className="deco bow" style={place(p)} viewBox="0 0 120 90">
      <g stroke="#4d6f96" strokeWidth="1.6" strokeLinejoin="round" fill={tone}>
        <path d="M58 38 C 40 10, 8 8, 10 30 C 12 50, 40 50, 58 42 Z" />
        <path d="M62 38 C 80 10, 112 8, 110 30 C 108 50, 80 50, 62 42 Z" />
        <path d="M55 44 C 46 60, 34 74, 22 86 L 34 88 L 40 78 C 48 68, 54 56, 58 46 Z" />
        <path d="M65 44 C 74 60, 86 74, 98 86 L 86 88 L 80 78 C 72 68, 66 56, 62 46 Z" />
        <ellipse cx="60" cy="41" rx="7" ry="8" />
      </g>
      <g stroke="#ffffff" strokeOpacity="0.7" strokeWidth="1.4" fill="none" strokeLinecap="round">
        <path d="M22 24 C 30 18, 42 22, 50 34" />
        <path d="M98 24 C 90 18, 78 22, 70 34" />
      </g>
    </svg>
  );
}

export function Starfish({ tone = "#eea37a", ...p }: Place & { tone?: string }) {
  return (
    <svg aria-hidden className="deco starfish" style={place(p)} viewBox="0 0 100 100">
      <path
        d="M50 4 C 55 22, 58 32, 64 38 C 74 38, 86 36, 97 38 C 86 46, 76 52, 70 58 C 74 70, 80 82, 82 95 C 70 86, 60 78, 50 72 C 40 78, 30 86, 18 95 C 20 82, 26 70, 30 58 C 24 52, 14 46, 3 38 C 14 36, 26 38, 36 38 C 42 32, 45 22, 50 4 Z"
        fill={tone}
        stroke="#b8643f"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <g fill="#fff4e6" opacity="0.85">
        {[[50, 20], [50, 32], [50, 46], [72, 42], [84, 40], [64, 64], [72, 78], [36, 64], [28, 78], [28, 42], [16, 40], [50, 58]].map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={i % 3 ? 1.8 : 2.4} />
        ))}
      </g>
    </svg>
  );
}

// Little ink doodles, as if drawn with a fine liner.
const doodles: Record<string, ReactNode> = {
  star: <path d="M20 3 L24 15 L37 15 L26 23 L30 36 L20 28 L10 36 L14 23 L3 15 L16 15 Z" />,
  sparkle: <path d="M20 4 C21 15, 25 19, 36 20 C25 21, 21 25, 20 36 C19 25, 15 21, 4 20 C15 19, 19 15, 20 4 Z" />,
  birds: <path d="M3 16 C 7 11, 11 11, 14 16 C 17 11, 21 11, 25 16 M22 27 C 25 23, 28 23, 30 27 C 32 23, 35 23, 38 27" />,
  waves: <path d="M2 12 C 8 6, 14 6, 20 12 S 32 18, 38 12 M2 22 C 8 16, 14 16, 20 22 S 32 28, 38 22 M2 32 C 8 26, 14 26, 20 32 S 32 38, 38 32" />,
  heart: <path d="M20 34 C 4 22, 2 10, 11 7 C 16 5, 19 9, 20 12 C 21 9, 24 5, 29 7 C 38 10, 36 22, 20 34 Z" />,
  swirl: <path d="M20 20 C 20 17, 24 17, 24 20 C 24 25, 16 25, 16 20 C 16 13, 28 13, 28 20 C 28 29, 12 29, 12 20 C 12 9, 34 9, 34 20" />,
  arrow: <path d="M4 30 C 12 10, 26 8, 34 14 M34 14 L26 12 M34 14 L32 22" />,
  sun: <path d="M20 13 A7 7 0 1 0 20.01 13 M20 3 V8 M20 32 V37 M3 20 H8 M32 20 H37 M8 8 L11 11 M29 29 L32 32 M8 32 L11 29 M29 11 L32 8" />,
};
export function Doodle({ kind, tone = "#2f4a6d", ...p }: Place & { kind: keyof typeof doodles; tone?: string }) {
  return (
    <svg aria-hidden className="deco doodle" style={place(p)} viewBox="0 0 40 40" fill="none" stroke={tone} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {doodles[kind]}
    </svg>
  );
}

export function PaperClip({ ...p }: Place) {
  return (
    <svg aria-hidden className="deco clip" style={place(p)} viewBox="0 0 24 64" fill="none">
      <path d="M8 20 V48 C 8 56, 18 56, 18 48 V12 C 18 2, 4 2, 4 12 V44" stroke="#9aa3ad" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M8 20 V48 C 8 56, 18 56, 18 48 V12 C 18 2, 4 2, 4 12 V44" stroke="#ffffff" strokeOpacity="0.6" strokeWidth="0.8" strokeLinecap="round" />
    </svg>
  );
}
