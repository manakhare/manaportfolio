"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { Suspense, useEffect, useLayoutEffect, useState } from "react";
import * as THREE from "three";
import Beach from "@/components/beach/Beach";
import "@/lib/three-console";
import { detectTier, tierSettings, type Tier } from "@/lib/quality";
import Book3D from "./Book3D";

// A perspective camera looking straight down at the sand, placed so that one
// world unit is exactly one CSS pixel on the page surface (z = 0). The HTML
// spread and the 3D book therefore line up without any conversion, while
// anything that lifts off the page (the cover opening) still gets real depth.
function PixelCamera() {
  const get = useThree((s) => s.get);
  const size = useThree((s) => s.size);
  useLayoutEffect(() => {
    const camera = get().camera as THREE.PerspectiveCamera;
    const d = size.height / 2 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    camera.position.set(0, 0, d);
    camera.near = d * 0.1;
    camera.far = d * 4;
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
  }, [get, size]);
  return null;
}

// Tells the page the 3D book is drawing (CSS then drops its fallback shadow).
function Ready() {
  useEffect(() => {
    const html = document.documentElement;
    html.setAttribute("data-3d", "");
    return () => html.removeAttribute("data-3d");
  }, []);
  return null;
}

export default function Scene() {
  const [tier] = useState<Tier>(() => detectTier());
  return (
    <Canvas
      dpr={tierSettings[tier].dpr}
      flat
      camera={{ fov: 30, position: [0, 0, 1000] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      style={{ position: "absolute", inset: 0 }}
    >
      <PixelCamera />
      <ambientLight intensity={1.9} />
      <directionalLight position={[-900, 900, 1600]} intensity={1.6} />
      <Suspense fallback={null}>
        <Beach />
        <Book3D />
        <Ready />
      </Suspense>
    </Canvas>
  );
}
