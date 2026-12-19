"use client";

import { useEffect, useRef } from "react";
import { tide, waveAt } from "@/lib/book-state";

// The painted beach behind the one-page view, with a sheet of water that runs
// up the sand and slides back on the same 8-second tide as the 3D beach. It
// also drives the tide clock, so the wave sound breaks when this wave does.
//
// The water is drawn in the painting's own pixel space and scaled exactly like
// the painting (cover, anchored to the top), so it always follows the painted
// shoreline: the wide painting for landscape screens, the tall one for portrait.

type Shore = {
  w: number;
  h: number;
  line: [number, number][]; // the painted foam line, left to right
  normal: [number, number]; // unit vector pointing up the sand
  reach: number; // how far a full wave runs past the painted line
};

const wide: Shore = {
  w: 960,
  h: 540,
  line: [[60, -20], [100, 0], [150, 16], [210, 44], [300, 64], [380, 80], [425, 98], [462, 130], [522, 154], [600, 166], [680, 186], [722, 214], [782, 244], [842, 266], [884, 286], [932, 304], [990, 318]],
  normal: [-0.34, 0.94],
  reach: 30,
};
const tall: Shore = {
  w: 675,
  h: 1200,
  line: [[-30, 130], [0, 142], [40, 166], [120, 200], [220, 226], [282, 252], [332, 290], [402, 320], [462, 340], [542, 352], [602, 372], [652, 396], [705, 412]],
  normal: [-0.37, 0.93],
  reach: 44,
};

// A smooth curve through the points (quadratic segments between midpoints).
function curve(pts: [number, number][]) {
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const [x, y] = pts[i];
    const [nx, ny] = pts[i + 1];
    d += ` Q${x} ${y} ${(x + nx) / 2} ${(y + ny) / 2}`;
  }
  const last = pts[pts.length - 1];
  return `${d} L${last[0]} ${last[1]}`;
}

// The same line, nudged along the normal with a little wobble, for the lace.
function offset(s: Shore, by: number, wobble: number) {
  return s.line.map(([x, y], i) => {
    const k = by + Math.sin(i * 2.3) * wobble;
    return [x + s.normal[0] * k, y + s.normal[1] * k] as [number, number];
  });
}

function Water({ s, id, className }: { s: Shore; id: string; className: string }) {
  const edge = curve(s.line);
  const [, y0] = s.line[0];
  // The sheet: the foam line, then round the top-right corner of the painting.
  const sheet = `${edge} L${s.w + 60} -60 L${s.line[0][0]} -60 L${s.line[0][0]} ${y0} Z`;
  const mid = s.line[Math.floor(s.line.length / 2)];
  return (
    <svg className={`shore-water ${className}`} viewBox={`0 0 ${s.w} ${s.h}`} preserveAspectRatio="xMidYMin slice" aria-hidden>
      <defs>
        <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={mid[0]} y1={mid[1]} x2={mid[0] - s.normal[0] * 140} y2={mid[1] - s.normal[1] * 140}>
          <stop offset="0" stopColor="#d8f0ee" stopOpacity="0.75" />
          <stop offset="0.25" stopColor="#8fd0d4" stopOpacity="0.45" />
          <stop offset="1" stopColor="#5fb3c4" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* Damp sand: stays dark a moment after the water slides back. */}
      <path className="shore-damp" d={curve(offset(s, s.reach * 0.9, 3))} />
      <g className="shore-run" style={{ ["--nx" as string]: s.normal[0], ["--ny" as string]: s.normal[1], ["--run" as string]: s.reach }}>
        <path d={sheet} fill={`url(#${id})`} />
        <path className="shore-lace" d={curve(offset(s, -9, 2.5))} />
        <path className="shore-foam" d={edge} />
      </g>
    </svg>
  );
}

export default function ShoreWash() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    const t0 = performance.now();
    let raf = 0;
    let damp = 0;
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const t = (now - t0) / 1000;
      // The wave sound listens to this clock.
      tide.time = t;
      tide.updatedAt = now;
      if (still.matches) return;
      const { ph, reach, strength } = waveAt(t);
      const r = reach * strength;
      // Sand darkens as the water arrives and dries slowly after it leaves.
      damp = Math.max(r, damp - 0.004);
      el.style.setProperty("--reach", r.toFixed(4));
      el.style.setProperty("--damp", damp.toFixed(3));
      el.style.setProperty("--foam", (ph < 0.36 ? 1 : 1 - (ph - 0.36) / 0.64).toFixed(3));
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div ref={ref} className="shore" aria-hidden>
      <Water s={wide} id="shore-wide" className="shore-wide" />
      <Water s={tall} id="shore-tall" className="shore-tall" />
    </div>
  );
}
