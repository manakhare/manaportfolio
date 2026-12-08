"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "@/lib/quality";

// A painted layer (any transparent image) that sways in the wind and rustles
// away from the cursor when it moves. This is the core of the 2.5D approach:
// AI-painted scene layers will be dropped in here as textures.

const vertex = /* glsl */ `
  #include <fog_pars_vertex>
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uPointerSpeed;
  uniform float uAspect;
  uniform float uStrength;
  uniform int uAnchor; // 0 bottom, 1 left, 2 right, 3 top, 4 hem (a standing figure: only the skirt moves)
  varying vec2 vUv;
  void main() {
    vUv = uv;
    float hem = smoothstep(0.5, 0.12, uv.y) * smoothstep(0.03, 0.12, uv.y);
    float w = uAnchor == 0 ? uv.y : uAnchor == 1 ? uv.x : uAnchor == 2 ? 1.0 - uv.x : uAnchor == 3 ? 1.0 - uv.y : hem;
    w = w * w;
    vec3 p = position;
    // Idle wind.
    float gust = sin(uTime * 0.7 + p.y * 0.6) * 0.5 + sin(uTime * 1.9 + p.x * 1.7 + p.y) * 0.25;
    p.x += gust * 0.08 * w * uStrength;
    p.y += sin(uTime * 2.3 + p.x * 3.0) * 0.02 * w * uStrength;
    // Cursor rustle: push leaves away from the pointer in screen space.
    vec4 clip = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    vec2 ndc = clip.xy / clip.w;
    vec2 diff = (ndc - uPointer) * vec2(uAspect, 1.0);
    float near = smoothstep(0.45, 0.0, length(diff));
    float shiver = sin(uTime * 18.0 + p.x * 9.0 + p.y * 7.0);
    vec2 push = normalize(diff + 1e-4) * near * uPointerSpeed * (0.35 + 0.15 * shiver);
    p.xy += push * w * uStrength;
    vec4 mvPosition = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    #include <fog_vertex>
  }
`;

const fragment = /* glsl */ `
  #include <fog_pars_fragment>
  uniform sampler2D uMap;
  uniform vec3 uTint;
  uniform int uAnchor;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    // Side branches fade out toward the middle of the screen instead of ending in a hard line.
    c.a *= uAnchor == 1 ? smoothstep(1.0, 0.8, vUv.x) : uAnchor == 2 ? smoothstep(0.0, 0.2, vUv.x) : 1.0;
    if (c.a < 0.08) discard;
    gl_FragColor = vec4(c.rgb * uTint, c.a);
    #include <fog_fragment>
  }
`;

type Anchor = "bottom" | "left" | "right" | "top" | "hem";
const anchorIndex: Record<Anchor, number> = { bottom: 0, left: 1, right: 2, top: 3, hem: 4 };

export function WindLayer({
  map,
  position,
  size,
  anchor = "bottom",
  strength = 1,
  tint = "#ffffff",
  fog = true,
}: {
  map: THREE.Texture;
  position: [number, number, number];
  size: [number, number];
  anchor?: Anchor;
  strength?: number;
  tint?: string;
  fog?: boolean; // false keeps a focal subject crisp through the fog
}) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const { pointer, viewport } = useThree();
  const last = useRef(new THREE.Vector2());
  const speed = useRef(0);

  const uniforms = useMemo(
    () =>
      THREE.UniformsUtils.merge([
        THREE.UniformsLib.fog,
        {
          uTime: { value: 0 },
          uPointer: { value: new THREE.Vector2(9, 9) },
          uPointerSpeed: { value: 0 },
          uAspect: { value: 1 },
          uStrength: { value: strength },
          uAnchor: { value: anchorIndex[anchor] },
          uMap: { value: null },
          uTint: { value: new THREE.Color(tint) },
        },
      ]),
    [anchor, strength, tint]
  );

  useFrame((state, dt) => {
    const m = mat.current;
    if (!m) return;
    const moved = last.current.distanceTo(pointer);
    last.current.copy(pointer);
    // Speed rises when the cursor moves and settles when it rests.
    speed.current = THREE.MathUtils.damp(speed.current, Math.min(moved / Math.max(dt, 1e-3), 6), 6, dt);
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uPointer.value.copy(pointer);
    m.uniforms.uPointerSpeed.value = speed.current * 0.12;
    m.uniforms.uAspect.value = viewport.aspect;
    m.uniforms.uMap.value = map;
  });

  return (
    <mesh position={position}>
      <planeGeometry args={[size[0], size[1], 48, 64]} />
      <shaderMaterial
        ref={mat}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        fog={fog}
        depthWrite={false}
      />
    </mesh>
  );
}

// Placeholder foliage painted in code until the AI-painted layers arrive.
export function useLeafTexture(side: "left" | "right", seed: number) {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const W = 512;
    const H = 1024;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d")!;
    const rand = seeded(seed);
    const edge = side === "left" ? 0 : W;
    const inward = side === "left" ? 1 : -1;

    // Branches reaching in from the outer edge.
    ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const y = rand() * H;
      ctx.strokeStyle = `rgba(${12 + rand() * 10}, ${10 + rand() * 8}, 6, 1)`;
      ctx.lineWidth = 4 + rand() * 10;
      ctx.beginPath();
      ctx.moveTo(edge, y);
      ctx.bezierCurveTo(
        edge + inward * W * 0.3,
        y + (rand() - 0.5) * 200,
        edge + inward * W * 0.55,
        y + (rand() - 0.3) * 260,
        edge + inward * W * (0.6 + rand() * 0.35),
        y + 80 + rand() * 120
      );
      ctx.stroke();
    }

    // Leaves: dense at the outer edge, thinning toward the middle of the screen.
    for (let i = 0; i < 2600; i++) {
      const t = Math.pow(rand(), 1.7);
      const x = edge + inward * t * W;
      const y = rand() * H;
      const len = 9 + rand() * 16;
      const g = 26 + rand() * 40;
      const lit = rand() < 0.06;
      ctx.fillStyle = lit
        ? `rgba(${120 + rand() * 60}, ${150 + rand() * 50}, 60, 0.95)`
        : `rgba(${8 + rand() * 14}, ${g}, ${16 + rand() * 14}, ${0.85 + rand() * 0.15})`;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rand() * Math.PI * 2);
      ctx.beginPath();
      ctx.ellipse(0, 0, len, len * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [side, seed]);
}

// A pair of leafy branches framing the view from both sides, sized to the screen.
export function Canopy({ cameraZ, depth = 4.5, y = 2.2, seed = 1 }: { cameraZ: number; depth?: number; y?: number; seed?: number }) {
  const left = useLeafTexture("left", seed);
  const right = useLeafTexture("right", seed + 100);
  const { camera, size } = useThree();
  const fov = (camera as THREE.PerspectiveCamera).fov ?? 50;
  const halfH = depth * Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const halfW = halfH * (size.width / size.height);
  const portrait = size.width < size.height;
  const inner = halfW * (portrait ? 0.25 : 0.42);
  const width = Math.max(halfW - inner + 1.2, 2.2);
  const height = halfH * 2.6;
  const z = cameraZ - depth;
  if (!left || !right) return null;
  return (
    <group>
      <WindLayer map={left} anchor="left" position={[-(inner + width / 2), y, z]} size={[width, height]} tint="#9fb59a" />
      <WindLayer map={right} anchor="right" position={[inner + width / 2, y, z]} size={[width, height]} tint="#9fb59a" />
    </group>
  );
}
