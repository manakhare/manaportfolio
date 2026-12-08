"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import Scenes from "@/components/scene/Scenes";
import Fireflies from "@/components/fx/Fireflies";
import { sceneFromPath } from "@/lib/scenes";
import { detectTier, tierSettings, type Tier } from "@/lib/quality";

// Flies the camera between scenes and blends fog/background colours.
function CameraRig() {
  const pathname = usePathname();
  const scene = sceneFromPath(pathname);
  const [first] = useState(scene);
  // Reduced motion: cut between scenes instead of flying.
  const reduced = useReducedMotion();
  const look = useRef(new THREE.Vector3(...scene.camera.target));
  const target = useRef(new THREE.Vector3());
  const ambient = useRef<THREE.AmbientLight>(null);
  const fog = useRef<THREE.Fog>(null);
  const background = useRef<THREE.Color>(null);
  const goal = useMemo(
    () => ({
      pos: new THREE.Vector3(...scene.camera.position),
      look: new THREE.Vector3(...scene.camera.target),
      fog: new THREE.Color(scene.fog.color),
    }),
    [scene]
  );

  useFrame(({ camera, pointer }, dt) => {
    const k = reduced ? 1 : 1 - Math.exp(-dt * 1.6);
    target.current.copy(goal.pos);
    if (!reduced) target.current.x += pointer.x * 0.35;
    if (!reduced) target.current.y += pointer.y * 0.18;
    camera.position.lerp(target.current, k);
    look.current.lerp(goal.look, k);
    camera.lookAt(look.current);
    if (fog.current) {
      fog.current.color.lerp(goal.fog, k);
      fog.current.near = THREE.MathUtils.lerp(fog.current.near, scene.fog.near, k);
      fog.current.far = THREE.MathUtils.lerp(fog.current.far, scene.fog.far, k);
      background.current?.copy(fog.current.color);
    }
    if (ambient.current) ambient.current.intensity = THREE.MathUtils.lerp(ambient.current.intensity, scene.ambient, k);
  });

  return (
    <>
      {/* Created once from the first scene, then blended in useFrame. */}
      <fog ref={fog} attach="fog" args={[first.fog.color, first.fog.near, first.fog.far]} />
      <color ref={background} attach="background" args={[first.fog.color]} />
      <ambientLight ref={ambient} intensity={first.ambient} color="#9fb8a8" />
    </>
  );
}

export default function World() {
  const [tier, setTier] = useState<Tier>("high");
  // Detected on the client only; the canvas is never server-rendered.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setTier(detectTier()), []);
  const settings = tierSettings[tier];
  const start = sceneFromPath(typeof window === "undefined" ? "/" : window.location.pathname);

  return (
    <Canvas
      dpr={settings.dpr}
      camera={{ fov: 50, near: 0.1, far: 120, position: start.camera.position }}
      gl={{ antialias: tier === "high", powerPreference: "high-performance" }}
      aria-hidden
    >
      <CameraRig />
      <Scenes />
      <Fireflies count={settings.fireflies} />
    </Canvas>
  );
}
