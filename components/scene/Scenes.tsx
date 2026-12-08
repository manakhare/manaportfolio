"use client";

import { Suspense, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { useTexture } from "@react-three/drei";
import { useRouter } from "next/navigation";
import { anchorEls, placeAnchor } from "@/lib/anchors";
import * as THREE from "three";
import { Canopy, WindLayer } from "@/components/fx/WindLayer";
import { MistBanks, Motes, PaintedBackdrop, type PlateAt } from "@/components/fx/Backdrop";
import { projects } from "@/lib/content";
import { scenes } from "@/lib/scenes";

const cam = (id: string) => scenes.find((s) => s.id === id)!.camera.position;
const tgt = (id: string) => scenes.find((s) => s.id === id)!.camera.target;

// A rectangle in a painting (u/v from the bottom-left) as a world position + size.
function rect(at: PlateAt, u1: number, v1: number, u2: number, v2: number, dz = 0.3) {
  const [x1, y1, z] = at(u1, v1, dz);
  const [x2, y2] = at(u2, v2, dz);
  return { position: [(x1 + x2) / 2, (y1 + y2) / 2, z] as [number, number, number], size: [x2 - x1, y2 - y1] as [number, number] };
}

// A clickable glowing thing (tree crack, wall crack, light portal).
function Portal({
  position,
  size,
  label,
  href,
  color = "#d9ec6f",
  subtle = false,
}: {
  position: [number, number, number];
  size: [number, number];
  label: string;
  href: string;
  color?: string;
  /** Brighten something already painted (a crack of light) instead of drawing a glowing shape. */
  subtle?: boolean;
}) {
  const router = useRouter();
  const [hover, setHover] = useState(false);
  const mat = useRef<THREE.MeshBasicMaterial>(null);
  const labelAt = useMemo(() => new THREE.Vector3(position[0], position[1] + size[1] / 2 + 0.4, position[2]), [position, size]);
  useFrame((s) => {
    const base = subtle ? (hover ? 0.5 : 0.1) : hover ? 0.95 : 0.7;
    if (mat.current) mat.current.opacity = base + Math.sin(s.clock.elapsedTime * 2) * (subtle ? 0.05 : 0.1);
    if (hover) placeAnchor("hint", labelAt, s.camera, s.size);
  });
  return (
    <group position={position}>
      <mesh
        onClick={() => router.push(href)}
        onPointerOver={() => {
          setHover(true);
          document.body.style.cursor = "pointer";
          const hint = anchorEls.get("hint");
          if (hint) hint.textContent = label;
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "";
          const hint = anchorEls.get("hint");
          if (hint) hint.style.visibility = "hidden";
        }}
      >
        {subtle ? <planeGeometry args={size} /> : <circleGeometry args={[size[0] / 2, 32]} />}
        <meshBasicMaterial
          ref={mat}
          color={color}
          transparent
          depthWrite={false}
          blending={subtle ? THREE.AdditiveBlending : THREE.NormalBlending}
          fog={false}
          toneMapped={false}
        />
      </mesh>
      {!subtle && <pointLight color={color} intensity={hover ? 14 : 9} distance={12} position={[0, 0, 1]} />}
    </group>
  );
}

// ---------- 1. The fork ----------
function Girl() {
  const map = useTexture("/assets/scenes/fork/girl.webp", (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
  });
  const halo = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, "rgba(217,236,111,0.9)");
    r.addColorStop(0.45, "rgba(217,236,111,0.3)");
    r.addColorStop(1, "rgba(217,236,111,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  const h = 1.6;
  // Not fogged, with a soft back-glow: she is the lit focal point the path leads to.
  return (
    <>
      <mesh position={[0, h * 0.55, -0.05]} renderOrder={-1}>
        <planeGeometry args={[h * 1.5, h * 1.7]} />
        <meshBasicMaterial map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
      </mesh>
      <WindLayer map={map} anchor="hem" strength={0.6} fog={false} position={[0, h / 2 - 0.02, 0]} size={[h * (680 / 1024), h]} />
    </>
  );
}

function Fork() {
  const girl = useRef<THREE.Group>(null);
  useFrame((s) => {
    if (girl.current) girl.current.rotation.z = Math.sin(s.clock.elapsedTime * 0.8) * 0.015;
  });
  return (
    <group>
      {/* Test: the painted fork plate far behind, everything that moves in front of it. */}
      <Suspense fallback={null}>
        <PaintedBackdrop
          src="/assets/scenes/fork/backdrop.webp"
          z={-20}
          focus={[0.5, 0.376]}
          anchorWorld={[0, 0, -7]}
          cameraStart={cam("fork")}
          cameraTarget={tgt("fork")}
          fadeFrom={-2}
          fadeTo={-16}
        />
      </Suspense>
      <MistBanks z={-7} seed={3} />
      {/* You, painted from your photos, standing where the roads split. */}
      <group ref={girl} position={[0, 0, -7]}>
        <Suspense fallback={null}>
          <Girl />
        </Suspense>
      </group>
      <Canopy cameraZ={cam("fork")[2]} seed={4} />
    </group>
  );
}

// ---------- 2. The deep wood ----------
function Forest() {
  return (
    <group>
      <Suspense fallback={null}>
        <PaintedBackdrop
          src="/assets/scenes/forest/backdrop.webp"
          z={-58}
          cameraStart={cam("forest")}
          cameraTarget={tgt("forest")}
          focus={[0.54, 0.45]}
          fadeFrom={-40}
          fadeTo={-54}
          dim={0.6}
        >
          {/* The painted crack in the giant tree is the door. */}
          {(at) => <Portal {...rect(at, 0.515, 0.36, 0.565, 0.97)} subtle label="Enter the hollow tree" href="/hollow" />}
        </PaintedBackdrop>
      </Suspense>
      <MistBanks z={-46} seed={8} color="#6f8f86" />
      {/* Spores lifting off the glowing mushrooms. */}
      <Motes position={[0, 1.6, -47]} box={[16, 4, 10]} count={160} colors={["#bfe36a", "#7fe0c8", "#e6f59a"]} drift={[0.02, 0.08, 0]} size={0.07} seed={22} />
      <Canopy cameraZ={cam("forest")[2]} seed={9} depth={4} y={2.6} />
    </group>
  );
}

// ---------- 3. Inside the hollow tree ----------
function Hollow() {
  return (
    <group>
      <Suspense fallback={null}>
        <PaintedBackdrop
          src="/assets/scenes/hollow/backdrop.webp"
          z={-88}
          cameraStart={cam("hollow")}
          cameraTarget={tgt("hollow")}
          focus={[0.55, 0.55]}
          fadeFrom={-76}
          fadeTo={-86}
          dim={0.62}
          vignette={0.35}
          margin={1.06}
        >
          {/* The crack in the right-hand wall, spilling daylight, leads on. */}
          {(at) => <Portal {...rect(at, 0.855, 0.3, 0.905, 0.8)} subtle label="The crack leads on" href="/falls" />}
        </PaintedBackdrop>
      </Suspense>
      <MistBanks z={-80} seed={31} color="#5f7f52" alpha={0.7} y={-0.3} />
      {/* Algae spores drifting up through the light. */}
      <Motes position={[0, 2.2, -82]} box={[11, 5, 6]} count={140} colors={["#9fe36a", "#5fd49a", "#d9ec6f"]} drift={[0, 0.12, 0]} size={0.06} wobble={0.2} seed={33} />
    </group>
  );
}

// ---------- 4. The falls ----------
const waterVertex = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
// Light streaks running down over the painted waterfall, so the water moves.
const waterFragment = /* glsl */ `
  uniform float uTime; varying vec2 vUv;
  float hash(float n){ return fract(sin(n)*43758.5453); }
  void main(){
    float col = floor(vUv.x * 110.0);
    float speed = 0.5 + hash(col) * 0.7;
    float streak = smoothstep(0.82, 1.0, fract(vUv.y * 4.0 + uTime * speed + hash(col + 3.0)));
    float edge = smoothstep(0.0, 0.2, vUv.x) * smoothstep(1.0, 0.8, vUv.x) * smoothstep(0.0, 0.08, vUv.y);
    gl_FragColor = vec4(vec3(0.75, 0.95, 1.0) * streak * edge * 0.35, 1.0);
    #include <colorspace_fragment>
  }
`;

function Waterfall({ position, size }: { position: [number, number, number]; size: [number, number] }) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  useFrame((s) => {
    if (mat.current) mat.current.uniforms.uTime.value = s.clock.elapsedTime;
  });
  return (
    <mesh position={position}>
      <planeGeometry args={size} />
      <shaderMaterial
        ref={mat}
        vertexShader={waterVertex}
        fragmentShader={waterFragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  );
}

function ProjectStone({ index, position }: { index: number; position: [number, number, number] }) {
  const p = projects[index];
  const router = useRouter();
  const [hover, setHover] = useState(false);
  const [x, y, z] = position;
  const gem = useRef<THREE.Mesh>(null);
  const open = () => router.push(`/falls/${p.slug}`);
  const labelAt = useMemo(() => new THREE.Vector3(x, y + 1.1, z), [x, y, z]);
  // The title label (rendered as DOM by FallsPanel) follows the stone.
  useFrame((s) => {
    placeAnchor(`project:${p.slug}`, labelAt, s.camera, s.size);
    if (gem.current) {
      gem.current.rotation.y = s.clock.elapsedTime * 0.6 + index;
      gem.current.position.y = Math.sin(s.clock.elapsedTime * 1.2 + index) * 0.08;
    }
  });
  return (
    <group position={position}>
      <mesh
        ref={gem}
        onClick={open}
        onPointerOver={() => {
          setHover(true);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          setHover(false);
          document.body.style.cursor = "";
        }}
        scale={hover ? 1.15 : 1}
      >
        <octahedronGeometry args={[0.62, 0]} />
        <meshStandardMaterial color="#c7e36a" emissive="#b5d64a" emissiveIntensity={hover ? 2.6 : 1.6} fog={false} />
      </mesh>
      <pointLight color="#d9ec6f" intensity={4} distance={6} />
    </group>
  );
}

// Where the eight projects sit in the falls painting, in two rows spaced so
// their labels never overlap or slip under the map: lights on the standing
// stones and the rocks beside the falls, then lights over the flower banks.
const stoneSpots: [number, number][] = [
  [0.26, 0.56],
  [0.4, 0.6],
  [0.73, 0.5],
  [0.88, 0.57],
  [0.22, 0.22],
  [0.4, 0.2],
  [0.66, 0.2],
  [0.84, 0.22],
];

function Falls() {
  return (
    <group>
      <Suspense fallback={null}>
        <PaintedBackdrop
          src="/assets/scenes/falls/backdrop.webp"
          z={-137}
          cameraStart={cam("falls")}
          cameraTarget={tgt("falls")}
          focus={[0.55, 0.45]}
          fadeFrom={-115}
          fadeTo={-131}
          dim={0.62}
          vignette={0.3}
          margin={1.06}
        >
          {(at) => (
            <>
              <Waterfall {...rect(at, 0.495, 0.37, 0.61, 0.96, 0.15)} />
              {/* Spray rising where the water hits the pool. */}
              <Motes position={at(0.55, 0.4, 0.8)} box={[5, 2.5, 2]} count={120} colors={["#e6fbff", "#bff0f5"]} drift={[0.05, 0.35, 0]} size={0.12} wobble={0.25} alpha={0.6} seed={44} />
              {projects.slice(0, stoneSpots.length).map((p, i) => (
                <ProjectStone key={p.slug} index={i} position={at(stoneSpots[i][0], stoneSpots[i][1], 0.8)} />
              ))}
              {/* Back / forward lights at the foot of the falls. */}
              <Portal position={at(0.46, 0.33, 0.8)} size={[0.6, 0.6]} label="Back to the hollow" href="/hollow" color="#9fe6f0" />
              <Portal position={at(0.64, 0.33, 0.8)} size={[0.6, 0.6]} label="On to the meadow" href="/meadow" />
            </>
          )}
        </PaintedBackdrop>
      </Suspense>
      <MistBanks z={-122} seed={41} color="#86b2b0" alpha={0.8} />
      {/* Glints over the flower path. */}
      <Motes position={[0, 0.8, -119]} box={[10, 1.6, 8]} count={90} colors={["#c8f07a", "#8fe0e6", "#ffffff"]} drift={[0.02, 0.04, 0]} size={0.07} seed={46} />
    </group>
  );
}

// ---------- 5. The meadow ----------
function Meadow() {
  return (
    <group>
      <Suspense fallback={null}>
        <PaintedBackdrop
          src="/assets/scenes/meadow/backdrop.webp"
          z={-185}
          cameraStart={cam("meadow")}
          cameraTarget={tgt("meadow")}
          focus={[0.66, 0.58]}
          fadeFrom={-1000}
          fadeTo={-1001}
          dim={0.85}
          vignette={0.6}
          grass={1}
        />
      </Suspense>
      <MistBanks z={-166} seed={61} color="#c9b6d6" alpha={0.5} y={0.3} />
      {/* Petals carried on the breeze. */}
      <Motes position={[0, 2.4, -160]} box={[26, 6, 14]} count={220} colors={["#f4b6d2", "#c6b3f5", "#ffffff", "#f7e27a"]} drift={[0.4, -0.12, 0]} size={0.09} wobble={0.35} alpha={0.75} seed={62} />
      {/* Fairies: a few bigger, warmer sparks wandering about. */}
      <Motes position={[0, 2, -162]} box={[18, 4, 10]} count={36} colors={["#ffe9a8", "#f7e27a", "#d9ec6f"]} drift={[0.06, 0.03, 0]} size={0.3} wobble={0.9} alpha={1} seed={63} />
    </group>
  );
}

export default function Scenes() {
  return (
    <>
      <Fork />
      <Forest />
      <Hollow />
      <Falls />
      <Meadow />
    </>
  );
}
