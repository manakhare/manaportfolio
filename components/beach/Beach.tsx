"use client";

import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { tide } from "@/lib/book-state";
import { useSiteTexture } from "@/lib/use-site-texture";

// The painted beach, with the tide animated on top of it. A shoreline map made
// from the painting (art/scrapbook/build-assets.cjs) stores the signed distance
// to the water's edge, so the wash follows the painted shore wherever it runs.

const vertex = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uShore;
  uniform vec2 uScale;
  uniform vec2 uOffset;
  uniform float uTime;
  uniform float uAspect;
  varying vec2 vUv;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; }
    return v;
  }

  void main() {
    vec2 uv = vUv * uScale + uOffset;
    vec3 col = texture2D(uMap, uv).rgb;
    // + out to sea, - up the sand; 1.0 is 12% of the painting's width.
    float s = (texture2D(uShore, uv).r - 0.5) * 2.0;
    vec2 np = uv * vec2(uAspect, 1.0);

    // One wave every 8s: a quick run up the sand, then a slow slide back.
    float t = uTime / 8.0;
    float ph = fract(t);
    float cyc = floor(t);
    float reach = smoothstep(0.0, 0.3, ph) * (1.0 - smoothstep(0.36, 1.0, ph));
    float strength = 0.7 + 0.3 * hash(vec2(cyc, 3.1));
    float wob = (fbm(np * 6.0 + vec2(cyc * 1.7, 0.0)) - 0.5) * 0.12;
    float amp = 0.56 * strength;
    float edge = -amp * reach + wob;
    float peak = -amp + wob;

    // The thin sheet of water running over the sand.
    float sheet = smoothstep(edge - 0.008, edge + 0.008, s) * (1.0 - smoothstep(0.02, 0.12, s));
    float depth = clamp((s - edge) / max(amp, 0.001), 0.0, 1.0);
    vec3 water = vec3(0.42, 0.77, 0.80);
    col = mix(col, mix(col * 0.92, water, 0.5), sheet * (0.45 + 0.45 * depth));

    // Wet sand where the wave has been, drying as it slides back; plus a band
    // near the water that never quite dries.
    float receding = smoothstep(0.36, 1.0, ph);
    float wetZone = step(peak, s) * (1.0 - step(edge, s)) * step(0.3, ph);
    float wet = wetZone * mix(1.0, 0.15, receding);
    wet += (1.0 - smoothstep(0.0, 0.36, -s)) * (1.0 - step(0.0, s)) * 0.3;
    col *= 1.0 - 0.2 * clamp(wet, 0.0, 1.0);

    // Foam: a broken white line at the edge with lace behind it, and a faint
    // ink line under it like the painting's own linework.
    float edgeLine = 1.0 - smoothstep(0.006, 0.05, abs(s - edge));
    float breakUp = smoothstep(0.25, 0.6, fbm(np * 34.0 + vec2(uTime * 0.04, cyc)));
    float lace = step(0.6, noise(np * 120.0 + vec2(cyc * 3.0, 0.0))) * sheet * (1.0 - smoothstep(0.0, 0.12, s - edge));
    float foam = clamp(edgeLine * (0.5 + 0.5 * breakUp) * (0.35 + 0.65 * reach) + lace * 0.55, 0.0, 1.0);
    col = mix(col, vec3(1.0, 0.995, 0.97), foam * 0.95);
    float ink = (1.0 - smoothstep(0.0, 0.007, abs(s - edge - 0.03))) * reach * breakUp;
    col = mix(col, vec3(0.2, 0.28, 0.34), ink * 0.22);

    // The open sea glints now and then.
    float glint = smoothstep(0.8, 1.0, noise(np * vec2(55.0, 110.0) + vec2(uTime * 0.22, uTime * 0.07)));
    col += glint * 0.07 * smoothstep(0.08, 0.35, s);

    gl_FragColor = vec4(col, 1.0);
    #include <colorspace_fragment>
  }
`;

const DEPTH = 80; // the beach sits a little below the book

export default function Beach() {
  const size = useThree((s) => s.size);
  const camera = useThree((s) => s.camera);
  const portrait = size.width < size.height;
  const [map, shore] = useSiteTexture(
    portrait
      ? ["/assets/scrapbook/beach-tall.webp", "/assets/scrapbook/shore-tall.png"]
      : ["/assets/scrapbook/beach-wide.webp", "/assets/scrapbook/shore-wide.png"],
  );

  useEffect(() => {
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    map.needsUpdate = true;
    shore.colorSpace = THREE.NoColorSpace;
    shore.needsUpdate = true;
  }, [map, shore]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          uMap: { value: null },
          uShore: { value: null },
          uScale: { value: new THREE.Vector2(1, 1) },
          uOffset: { value: new THREE.Vector2(0, 0) },
          uTime: { value: 0 },
          uAspect: { value: 1 },
        },
      }),
    [],
  );
  useEffect(() => () => material.dispose(), [material]);

  const reduced = useRef(false);
  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);
  useFrame((state, dt) => {
    const u = material.uniforms;
    // "cover" crop anchored to the top, exactly like the CSS poster behind it.
    const img = map.image as { width: number; height: number };
    const texAspect = img.width / img.height;
    const planeAspect = state.size.width / state.size.height;
    u.uMap.value = map;
    u.uShore.value = shore;
    u.uAspect.value = texAspect;
    if (planeAspect > texAspect) {
      u.uScale.value.set(1, texAspect / planeAspect);
      u.uOffset.value.set(0, 1 - texAspect / planeAspect);
    } else {
      u.uScale.value.set(planeAspect / texAspect, 1);
      u.uOffset.value.set((1 - planeAspect / texAspect) / 2, 0);
    }
    u.uTime.value = reduced.current ? 5.6 : u.uTime.value + Math.min(dt, 0.1);
    // Share the clock with the wave sound so you hear the wave you see.
    tide.time = u.uTime.value;
    tide.updatedAt = performance.now();
  });

  // Scale the plane so it exactly fills the view at its depth.
  const fov = (camera as THREE.PerspectiveCamera).fov ?? 30;
  const d = size.height / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  const k = (d + DEPTH) / Math.max(d, 1);
  return (
    <mesh position={[0, 0, -DEPTH]} scale={[size.width * k, size.height * k, 1]} material={material} renderOrder={-1}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
