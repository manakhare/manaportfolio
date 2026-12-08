// Rough device tier so phones and low-power laptops get a lighter world.
export type Tier = "high" | "low";

export function detectTier(): Tier {
  if (typeof window === "undefined") return "high";
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency ?? 8;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  return coarse || cores <= 4 || memory <= 4 ? "low" : "high";
}

export const tierSettings = {
  high: { dpr: [1, 1.75] as [number, number], fireflies: 520, trees: 1, leaves: true },
  low: { dpr: [1, 1.25] as [number, number], fireflies: 200, trees: 0.6, leaves: true },
};

// Deterministic random so the forest looks the same on every visit.
export function seeded(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
