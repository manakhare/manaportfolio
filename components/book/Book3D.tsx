"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { bookState } from "@/lib/book-state";
import { useSiteTexture } from "@/lib/use-site-texture";

// The physical book under the HTML pages: boards, page blocks and a soft
// contact shadow. It measures the HTML book every frame and follows it, so the
// HTML stays the source of truth for layout on every screen size (including
// the one-page mode, where the book slides sideways). The cover and the page
// turns themselves are HTML in CSS 3D, with the same camera as this scene.

const PAPER = "#f7f0e3";

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

// Fine horizontal lines for the edges of the page block.
function pageEdgeTexture() {
  const [c, g] = makeCanvas(64, 64);
  g.fillStyle = "#efe6d4";
  g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 3) {
    g.fillStyle = y % 6 ? "rgba(150,120,80,0.16)" : "rgba(150,120,80,0.28)";
    g.fillRect(0, y, 64, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// A soft, rounded shadow blob (drawn with canvas shadowBlur, which every
// browser supports, unlike ctx.filter).
function shadowTexture() {
  const [c, g] = makeCanvas(256, 256);
  g.shadowColor = "rgba(40,25,10,1)";
  g.shadowBlur = 34;
  g.shadowOffsetX = 1000;
  g.fillStyle = "#000";
  g.beginPath();
  g.roundRect(48 - 1000, 48, 160, 160, 18);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// The cover photo with my name written on its paper label.
function coverWithLabel(img: HTMLImageElement) {
  const [c, g] = makeCanvas(img.width, img.height);
  g.drawImage(img, 0, 0);
  const css = getComputedStyle(document.body);
  const serif = css.getPropertyValue("--font-fraunces") || "Georgia, serif";
  const hand = css.getPropertyValue("--font-caveat") || "cursive";
  const w = img.width;
  const h = img.height;
  g.textAlign = "center";
  g.fillStyle = "#1f2a5c";
  g.font = `700 ${Math.round(w * 0.082)}px ${serif}`;
  g.fillText("Mana Khare", w * 0.5, h * 0.285, w * 0.44);
  g.fillStyle = "#8a3b23";
  g.font = `${Math.round(w * 0.06)}px ${hand}`;
  g.fillText("field notes", w * 0.5, h * 0.345, w * 0.4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export default function Book3D() {
  const coverPhoto = useSiteTexture("/assets/scrapbook/cover.webp");
  const group = useRef<THREE.Group>(null);
  const hinge = useRef<THREE.Group>(null);
  const right = useRef<THREE.Mesh>(null);
  const left = useRef<THREE.Mesh>(null);
  const backBoard = useRef<THREE.Mesh>(null);
  const frontBoard = useRef<THREE.Mesh>(null);
  const shadow = useRef<THREE.Mesh>(null);

  const edges = useMemo(() => pageEdgeTexture(), []);
  const shadowMap = useMemo(() => shadowTexture(), []);

  const coverMat = useMemo(() => new THREE.MeshLambertMaterial({ color: "#ffffff" }), []);
  const linenMat = useMemo(() => new THREE.MeshLambertMaterial({ color: "#d8c8a8" }), []);
  const paperMat = useMemo(() => new THREE.MeshLambertMaterial({ color: PAPER }), []);
  const edgeMat = useMemo(() => new THREE.MeshLambertMaterial({ color: "#ffffff", map: edges }), [edges]);
  // Box faces: +x, -x, +y, -y, +z (up, towards the camera), -z.
  const blockMats = useMemo(() => [edgeMat, edgeMat, edgeMat, edgeMat, paperMat, paperMat], [edgeMat, paperMat]);
  const frontMats = useMemo(() => [linenMat, linenMat, linenMat, linenMat, paperMat, coverMat], [linenMat, paperMat, coverMat]);

  useEffect(() => {
    coverPhoto.colorSpace = THREE.SRGBColorSpace;
    linenMat.map = coverPhoto; // the linen weave, for the board edges around the pages
    linenMat.needsUpdate = true;
    coverMat.map = coverPhoto;
    coverMat.needsUpdate = true;
    let alive = true;
    document.fonts.ready.then(() => {
      if (!alive) return;
      coverMat.map = coverWithLabel(coverPhoto.image as HTMLImageElement);
      coverMat.needsUpdate = true;
    });
    return () => {
      alive = false;
    };
  }, [coverPhoto, coverMat, linenMat]);

  useFrame((three) => {
    const el = document.querySelector<HTMLElement>(".book");
    if (!el || !group.current || !hinge.current) return;
    // Phones get a notepad drawn in HTML/CSS; the 3D book only suits the spread.
    const notepad = document.documentElement.hasAttribute("data-single");
    group.current.visible = !notepad;
    if (notepad) return;
    const r = el.getBoundingClientRect();
    const pw = r.width / 2;
    const ph = r.height;
    if (pw < 2) return;

    // Follow the HTML book wherever CSS (or the book controller) put it.
    const vw = three.size.width;
    const vh = three.size.height;
    const cx = r.left + r.width / 2 - vw / 2;
    const cy = vh / 2 - (r.top + r.height / 2);

    // The front board follows the HTML cover (closed, knocking, swinging open)
    // as driven by the book controller; flat once the book is open.
    const intro = document.documentElement.dataset.intro;
    const angle = intro === "closed" || intro === "opening" ? bookState.cover : 0;

    const T = THREE.MathUtils.clamp(pw * 0.028, 6, 15); // page block thickness
    const B = 4; // board thickness
    const o = THREE.MathUtils.clamp(pw * 0.018, 5, 12); // board overhang

    group.current.position.set(cx, cy, 0);
    hinge.current.rotation.y = angle;
    hinge.current.position.z = Math.sin(angle) * 2; // a hair of lift so faces never z-fight

    right.current!.scale.set(pw, ph, T);
    right.current!.position.set(pw / 2, 0, -T / 2);
    left.current!.scale.set(pw, ph, T);
    left.current!.position.set(-pw / 2, 0, -T / 2);
    backBoard.current!.scale.set(pw + o, ph + 2 * o, B);
    backBoard.current!.position.set((pw + o) / 2, 0, -T - B / 2);
    frontBoard.current!.scale.set(pw + o, ph + 2 * o, B);
    frontBoard.current!.position.set(-(pw + o) / 2, 0, -T - B / 2);

    // Shadow follows the book's footprint: one half while closed, both when open.
    const open = 1 - angle / Math.PI;
    const footW = (pw + o) * (1 + open);
    const footX = (pw + o) / 2 - ((pw + o) / 2) * open;
    shadow.current!.scale.set(footW * 1.32, (ph + 2 * o) * 1.32, 1);
    shadow.current!.position.set(footX + 14, -18, -T - B - 1);
  });

  return (
    <group ref={group}>
      <mesh ref={shadow} renderOrder={0}>
        <planeGeometry args={[1, 1]} />
        <meshBasicMaterial map={shadowMap} transparent opacity={0.42} depthWrite={false} />
      </mesh>
      <mesh ref={backBoard} material={linenMat}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <mesh ref={right} material={blockMats}>
        <boxGeometry args={[1, 1, 1]} />
      </mesh>
      <group ref={hinge}>
        <mesh ref={frontBoard} material={frontMats}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
        <mesh ref={left} material={blockMats}>
          <boxGeometry args={[1, 1, 1]} />
        </mesh>
      </group>
    </group>
  );
}
