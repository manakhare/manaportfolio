// Deterministic torn-paper outlines for CSS clip-path, so every scrap has its
// own ragged edge but renders identically on the server and the client.
import { seeded } from "./quality";

interface TornOptions {
  jag?: number; // how deep the tears go, in % of the box
  steps?: number; // points per side
  edges?: string; // which sides are torn: any of "trbl"
  box?: [number, number, number, number]; // x0, y0, x1, y1 in % (default: the whole element)
}

export function tornPolygon(seed: number, { jag = 1.6, steps = 26, edges = "trbl", box = [0, 0, 100, 100] }: TornOptions = {}) {
  const rand = seeded(seed);
  const [x0, y0, x1, y1] = box;
  const pts: string[] = [];
  const side = (from: [number, number], to: [number, number], torn: boolean, inward: [number, number]) => {
    for (let i = 0; i < steps; i++) {
      const t = i / steps;
      const k = torn ? rand() * jag : 0;
      const x = from[0] + (to[0] - from[0]) * t + inward[0] * k;
      const y = from[1] + (to[1] - from[1]) * t + inward[1] * k;
      pts.push(`${x.toFixed(2)}% ${y.toFixed(2)}%`);
    }
  };
  side([x0, y0], [x1, y0], edges.includes("t"), [0, 1]);
  side([x1, y0], [x1, y1], edges.includes("r"), [-1, 0]);
  side([x1, y1], [x0, y1], edges.includes("b"), [0, -1]);
  side([x0, y1], [x0, y0], edges.includes("l"), [1, 0]);
  return `polygon(${pts.join(", ")})`;
}
