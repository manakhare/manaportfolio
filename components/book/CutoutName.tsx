import type { CSSProperties } from "react";

// A name spelled in letters cut from magazines, packets and beach postcards,
// each glued down at its own angle. On arrival they fly in from all over the
// cover and settle into place (pure CSS: see .cutout in globals.css, which also
// holds them still for reduced motion). The heading reads as plain text to
// screen readers, search engines and LLMs; the letters are decoration.

// Papers from the beach palette: sea, sand, coral, navy, newsprint, kraft.
const papers = [
  { bg: "#2f6f8f", fg: "#fdf6e6" },
  { bg: "#f6efe0", fg: "#1f2a5c" },
  { bg: "#e9876b", fg: "#fffaf0" },
  { bg: "#1f2a44", fg: "#f2c1a6" },
  { bg: "#c8a57b", fg: "#2b1d12" },
  { bg: "#8fc7cf", fg: "#1f2a44" },
  { bg: "#fff3b8", fg: "#8a3b23" },
  { bg: "#e4ddd0", fg: "#141414", news: true },
  { bg: "#b0412a", fg: "#fdf6e6" },
  { bg: "#d9c4dc", fg: "#1f2a5c" },
];
const faces = ["var(--font-abril)", "var(--font-alfa)", "var(--font-elite)", "var(--font-ultra)", "var(--font-fraunces)", "var(--font-inter)", "var(--font-caveat)"];
// Some faces read best in capitals, some in lower case, as in a ransom note.
const lower = new Set([2, 6]);

// Small deterministic random numbers, so server and browser agree.
function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

// An irregular quadrilateral-ish outline, like a letter snipped with scissors.
function snip(seed: number) {
  const j = (k: number) => (rand(seed + k) * 9).toFixed(1);
  return `polygon(${j(1)}% ${j(2)}%, ${50 + (rand(seed + 3) - 0.5) * 10}% ${j(4)}%, ${100 - +j(5)}% ${j(6)}%, ${100 - +j(7)}% ${50 + (rand(seed + 8) - 0.5) * 12}%, ${100 - +j(9)}% ${100 - +j(10)}%, ${j(11)}% ${100 - +j(12)}%, ${j(13)}% ${50 + (rand(seed + 14) - 0.5) * 10}%)`;
}

export default function CutoutName({ name, id, className = "", seed = 4, style, as: Tag = "h1" }: { name: string; id?: string; className?: string; seed?: number; style?: CSSProperties; as?: "h1" | "p" }) {
  const words = name.split(" ");
  let n = 0;
  return (
    <Tag id={id} className={`cutout ${className}`} style={style}>
      <span className="sr-only">{name}</span>
      {words.map((word, wi) => (
        <span key={word + wi} className="cutout-word" aria-hidden>
          {[...word].map((ch, ci) => {
            const i = n++;
            const s = seed * 31 + i * 7.3;
            const paper = papers[Math.floor(rand(s) * papers.length)];
            const fi = Math.floor(rand(s + 1) * faces.length);
            const style = {
              "--bg": paper.bg,
              "--fg": paper.fg,
              "--face": faces[fi],
              "--r": `${((rand(s + 2) - 0.5) * 14).toFixed(1)}deg`,
              "--lift": `${((rand(s + 3) - 0.5) * 0.12).toFixed(3)}em`,
              "--size": (0.86 + rand(s + 4) * 0.26).toFixed(2),
              // Where it flies in from, and when.
              "--fx": `${((rand(s + 5) - 0.5) * 260).toFixed(0)}%`,
              "--fy": `${((rand(s + 6) - 0.5) * 320).toFixed(0)}%`,
              "--fr": `${((rand(s + 7) - 0.5) * 220).toFixed(0)}deg`,
              "--d": `${(0.15 + i * 0.07 + rand(s + 8) * 0.12).toFixed(2)}s`,
              "--clip": snip(Math.round(s * 13)),
            } as CSSProperties;
            const glyph = lower.has(fi) ? ch.toLowerCase() : ci === 0 || rand(s + 9) > 0.45 ? ch.toUpperCase() : ch.toLowerCase();
            return (
              <span key={ci} className={`cut${paper.news ? " cut-news" : ""}`} style={style}>
                <span className="cut-paper">{glyph}</span>
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
