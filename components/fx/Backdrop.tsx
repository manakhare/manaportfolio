"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { seeded } from "@/lib/quality";

type V3 = [number, number, number];

// A painted scene plate placed far behind the action. It is one flat image,
// but the shader keeps it breathing: foliage sways, the glowing parts pulse,
// and the edges sink into darkness. Moving layers sit in front of it.

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uTime;
  uniform float uDim;
  uniform float uOpacity;
  uniform float uGrass;
  uniform float uVignette;
  uniform vec2 uFocus;
  varying vec2 vUv;
  void main() {
    vec2 uv = vUv;
    // Foliage lives at the top and the sides of the plate (and grass at the bottom): let it sway.
    float edge = max(smoothstep(0.55, 1.0, uv.y), max(smoothstep(0.28, 0.0, uv.x), smoothstep(0.72, 1.0, uv.x)));
    edge = max(edge, smoothstep(0.4, 0.0, uv.y) * uGrass);
    uv.x += (sin(uTime * 0.9 + uv.y * 14.0) * 0.0025 + sin(uTime * 1.7 + uv.y * 31.0 + uv.x * 9.0) * 0.0012) * edge;
    uv.y += sin(uTime * 1.1 + uv.x * 12.0) * 0.0018 * edge;
    vec4 c = texture2D(uMap, uv);
    // Greenish-yellow light in the painting breathes.
    float glow = smoothstep(0.35, 0.8, c.g) * smoothstep(0.05, 0.3, c.g - c.b);
    float pulse = 0.8 + 0.25 * sin(uTime * 1.3) + 0.1 * sin(uTime * 3.7);
    vec3 col = c.rgb * uDim + c.rgb * glow * pulse * 0.9;
    // The world falls away into dark around the lit focus.
    float v = smoothstep(0.9, 0.2, length((vUv - uFocus) * vec2(1.25, 1.0)));
    col *= mix(uVignette, 1.0, v);
    gl_FragColor = vec4(col, uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/** Maps a point in the painting (u across, v up from the bottom) to world space, nudged dz toward the camera. */
export type PlateAt = (u: number, v: number, dz?: number) => V3;

export function PaintedBackdrop({
  src,
  z,
  cameraStart,
  cameraTarget,
  focus = [0.5, 0.5],
  anchorWorld,
  fadeFrom,
  fadeTo,
  dim = 0.55,
  vignette = 0.25,
  grass = 0,
  margin = 1.22,
  children,
}: {
  src: string;
  /** World z of the plate. */
  z: number;
  cameraStart: V3;
  cameraTarget: V3;
  /** Where the light is in the painting (uv, origin bottom-left). The vignette centres on it. */
  focus?: [number, number];
  /** Optional: a world point that the focus must sit exactly behind (e.g. the girl's feet). */
  anchorWorld?: V3;
  /** Camera z where the plate starts fading, and where it is gone. */
  fadeFrom: number;
  fadeTo: number;
  dim?: number;
  /** How dark the edges get (1 = no vignette). */
  vignette?: number;
  /** 1 = sway the bottom of the plate too (meadow grass). */
  grass?: number;
  /** How much bigger than the view the plate is (room for parallax; smaller shows more of the painting). */
  margin?: number;
  /** Things pinned onto spots in the painting. */
  children?: (at: PlateAt) => ReactNode;
}) {
  const map = useTexture(src, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const { size, camera } = useThree();
  const fov = (camera as THREE.PerspectiveCamera).fov ?? 50;
  const [fu, fv] = focus;
  const [cx, cy, cz] = cameraStart;
  const ty = cameraTarget[1];
  const tz = cameraTarget[2];
  const ay = anchorWorld?.[1];
  const az = anchorWorld?.[2];

  // Size the plate to cover the view (with room for parallax), then place it
  // either so the focus sits behind anchorWorld, or centred on the line of sight.
  const { w, h, y } = useMemo(() => {
    const img = map.image as { width: number; height: number };
    const imgAspect = img.width / img.height;
    const d = cz - z;
    const viewH = 2 * d * Math.tan(THREE.MathUtils.degToRad(fov / 2));
    const viewW = viewH * (size.width / size.height);
    const h = Math.max(viewH, viewW / imgAspect) * margin;
    if (ay !== undefined && az !== undefined) {
      const focusY = cy + (ay - cy) * ((cz - z) / (cz - az));
      return { w: h * imgAspect, h, y: focusY + (0.5 - fv) * h };
    }
    const sightY = cy + (ty - cy) * ((cz - z) / (cz - tz));
    return { w: h * imgAspect, h, y: sightY };
  }, [map, size.width, size.height, fov, z, fv, cy, cz, ty, tz, ay, az, margin]);

  const at: PlateAt = (u, v, dz = 0.3) => [cx + (u - 0.5) * w, y + (v - 0.5) * h, z + dz];

  const uniforms = useMemo(
    () => ({
      uMap: { value: map },
      uTime: { value: 0 },
      uDim: { value: dim },
      uOpacity: { value: 1 },
      uGrass: { value: grass },
      uVignette: { value: vignette },
      uFocus: { value: new THREE.Vector2(fu, fv) },
    }),
    [map, dim, grass, vignette, fu, fv]
  );
  const mat = useRef<THREE.ShaderMaterial>(null);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame((s) => {
    if (!mat.current || !mesh.current) return;
    mat.current.uniforms.uTime.value = s.clock.elapsedTime;
    const o = THREE.MathUtils.smoothstep(s.camera.position.z, fadeTo, fadeFrom);
    mat.current.uniforms.uOpacity.value = o;
    // While fully shown, hide the next scene's layers behind it; while fading, let them through.
    mat.current.depthWrite = o > 0.98;
    mesh.current.visible = o > 0.01;
  });

  return (
    <>
      <mesh ref={mesh} position={[cx, y, z]} renderOrder={-10}>
        <planeGeometry args={[w, h]} />
        <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} />
      </mesh>
      {children?.(at)}
    </>
  );
}

// Soft banks of mist drifting sideways between the layers.
const fogFragment = /* glsl */ `
  uniform float uTime;
  uniform float uSpeed;
  uniform float uSeed;
  uniform float uAlpha;
  uniform vec3 uColor;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; }
    return v;
  }
  void main() {
    vec2 p = vUv * vec2(6.0, 1.6) + vec2(uTime * uSpeed + uSeed, uSeed * 0.37);
    float n = fbm(p + fbm(p * 0.7 + uTime * 0.03));
    float band = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.45, vUv.y);
    float sides = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x);
    float a = smoothstep(0.38, 0.85, n) * band * sides * uAlpha;
    gl_FragColor = vec4(uColor, a);
    #include <colorspace_fragment>
  }
`;

function FogSheet({ position, size, speed, seed, alpha, color }: {
  position: V3;
  size: [number, number];
  speed: number;
  seed: number;
  alpha: number;
  color: string;
}) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSpeed: { value: speed },
      uSeed: { value: seed },
      uAlpha: { value: alpha },
      uColor: { value: new THREE.Color(color) },
    }),
    [speed, seed, alpha, color]
  );
  const mat = useRef<THREE.ShaderMaterial>(null);
  useFrame((s) => {
    if (mat.current) mat.current.uniforms.uTime.value = s.clock.elapsedTime;
  });
  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <shaderMaterial ref={mat} uniforms={uniforms} vertexShader={vertex} fragmentShader={fogFragment} transparent depthWrite={false} />
    </mesh>
  );
}

export function MistBanks({ z, seed = 0, color = "#7f9a86", alpha = 1, y = 0 }: { z: number; seed?: number; color?: string; alpha?: number; y?: number }) {
  const c = new THREE.Color(color);
  const lighter = (k: number) => "#" + c.clone().lerp(new THREE.Color("#ffffff"), k).getHexString();
  return (
    <group position={[0, y, 0]}>
      <FogSheet position={[0, 0.9, z - 9]} size={[34, 3.2]} speed={0.035} seed={seed + 1} alpha={0.32 * alpha} color={color} />
      <FogSheet position={[0, 0.7, z - 4]} size={[26, 2.4]} speed={-0.05} seed={seed + 7} alpha={0.26 * alpha} color={lighter(0.12)} />
      <FogSheet position={[0, 0.45, z + 2]} size={[18, 1.6]} speed={0.07} seed={seed + 13} alpha={0.2 * alpha} color={lighter(0.25)} />
    </group>
  );
}

// Drifting motes: spores, waterfall spray, petals. Each point wanders inside a
// box, carried by a steady drift plus its own little wobble, and twinkles.
const moteVertex = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBox;
  uniform vec3 uDrift;
  uniform float uSize;
  uniform float uWobble;
  attribute vec3 aSeed;
  attribute vec3 aColor;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    vec3 p = aSeed * uBox + uDrift * uTime * (0.6 + 0.8 * fract(aSeed.x * 13.7));
    p = mod(p + uBox * 0.5, uBox) - uBox * 0.5;
    p.x += sin(uTime * (0.6 + aSeed.y) + aSeed.z * 20.0) * uWobble;
    p.y += cos(uTime * (0.5 + aSeed.z) + aSeed.x * 20.0) * uWobble * 0.6;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * (0.6 + fract(aSeed.y * 7.3)) * (300.0 / -mv.z);
    vColor = aColor;
    vTw = 0.55 + 0.45 * sin(uTime * (1.5 + aSeed.x * 3.0) + aSeed.y * 40.0);
  }
`;
const moteFragment = /* glsl */ `
  uniform float uAlpha;
  varying vec3 vColor;
  varying float vTw;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float a = smoothstep(0.5, 0.0, d);
    gl_FragColor = vec4(vColor, a * a * uAlpha * vTw);
    #include <colorspace_fragment>
  }
`;

export function Motes({
  position,
  box,
  count,
  colors,
  drift,
  size = 0.12,
  wobble = 0.15,
  alpha = 0.9,
  seed = 1,
}: {
  position: V3;
  box: V3;
  count: number;
  colors: string[];
  drift: V3;
  size?: number;
  wobble?: number;
  alpha?: number;
  seed?: number;
}) {
  const geo = useMemo(() => {
    const rand = seeded(seed);
    const seeds = new Float32Array(count * 3);
    const cols = new Float32Array(count * 3);
    const palette = colors.map((c) => new THREE.Color(c));
    for (let i = 0; i < count; i++) {
      seeds.set([rand() - 0.5, rand() - 0.5, rand() - 0.5], i * 3);
      const c = palette[Math.floor(rand() * palette.length)];
      cols.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 3));
    g.setAttribute("aColor", new THREE.BufferAttribute(cols, 3));
    return g;
  }, [count, colors, seed]);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uBox: { value: new THREE.Vector3(...box) },
      uDrift: { value: new THREE.Vector3(...drift) },
      uSize: { value: size },
      uWobble: { value: wobble },
      uAlpha: { value: alpha },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [box[0], box[1], box[2], drift[0], drift[1], drift[2], size, wobble, alpha]
  );
  const mat = useRef<THREE.ShaderMaterial>(null);
  useFrame((s) => {
    if (mat.current) mat.current.uniforms.uTime.value = s.clock.elapsedTime;
  });
  return (
    <points position={position} geometry={geo} frustumCulled={false}>
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={moteVertex}
        fragmentShader={moteFragment}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
