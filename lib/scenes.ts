// The journey: one registry drives routes, camera, fog, the map and the poem.
// Scenes are laid out along -Z so the camera "walks" deeper into the world.

export type SceneId = "fork" | "forest" | "hollow" | "falls" | "meadow";

export type Vec3 = [number, number, number];

export interface SceneDef {
  id: SceneId;
  path: string;
  title: string; // map landmark label
  poem: string; // line revealed when the visitor arrives
  camera: { position: Vec3; target: Vec3 };
  fog: { color: string; near: number; far: number };
  ambient: number;
}

export const scenes: SceneDef[] = [
  {
    id: "fork",
    path: "/",
    title: "The Fork",
    poem: "Two roads diverged in a wood, and I—",
    camera: { position: [0, 1.7, 9], target: [0, 1.4, -10] },
    fog: { color: "#050b09", near: 6, far: 34 },
    ambient: 0.25,
  },
  {
    id: "forest",
    path: "/forest",
    title: "The Deep Wood",
    poem: "…was curious about the forest.",
    camera: { position: [0, 1.9, -34], target: [0, 2.4, -52] },
    fog: { color: "#04100b", near: 4, far: 30 },
    ambient: 0.22,
  },
  {
    id: "hollow",
    path: "/hollow",
    title: "The Hollow Tree",
    poem: "…so I followed the light.",
    camera: { position: [0, 1.8, -74], target: [0, 2.2, -86] },
    fog: { color: "#0a1408", near: 6, far: 26 },
    ambient: 0.35,
  },
  {
    id: "falls",
    path: "/falls",
    title: "The Falls",
    poem: "…and found the things I built.",
    camera: { position: [0, 2.2, -111], target: [0, 3.2, -127] },
    fog: { color: "#06141a", near: 8, far: 40 },
    ambient: 0.4,
  },
  {
    id: "meadow",
    path: "/meadow",
    title: "The Meadow",
    poem: "…and now, the meadow, where we meet.",
    camera: { position: [0, 2.0, -150], target: [0, 1.4, -166] },
    fog: { color: "#2a2a3a", near: 10, far: 48 },
    ambient: 0.8,
  },
];

export function sceneIndexFromPath(pathname: string): number {
  if (pathname.startsWith("/falls")) return scenes.findIndex((s) => s.id === "falls");
  const i = scenes.findIndex((s) => s.path === pathname);
  return i === -1 ? 0 : i;
}

export function sceneFromPath(pathname: string): SceneDef {
  return scenes[sceneIndexFromPath(pathname)];
}
