"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { seeded } from "@/lib/quality";

const vertex = /* glsl */ `
  uniform float uTime;
  uniform vec3 uMouse;
  uniform float uPixelRatio;
  attribute float aSeed;
  varying float vFlicker;
  void main() {
    vec3 p = position;
    float t = uTime * (0.25 + aSeed * 0.35) + aSeed * 40.0;
    p += vec3(sin(t) * 0.9, sin(t * 1.3 + aSeed * 6.0) * 0.45, cos(t * 0.8) * 0.9);
    // Fireflies drift toward the cursor when it is near.
    vec3 d = uMouse - p;
    float pull = smoothstep(3.2, 0.0, length(d));
    p += d * pull * 0.45;
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vFlicker = 0.55 + 0.45 * sin(uTime * (1.5 + aSeed * 3.0) + aSeed * 20.0);
    gl_PointSize = (26.0 + aSeed * 22.0) * uPixelRatio / -mv.z;
  }
`;

const fragment = /* glsl */ `
  uniform vec3 uColor;
  varying float vFlicker;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    float glow = pow(core, 2.6);
    gl_FragColor = vec4(uColor, glow * vFlicker);
  }
`;

// Drifting fireflies spread along the whole journey. They gather toward the cursor.
export default function Fireflies({ count }: { count: number }) {
  const material = useRef<THREE.ShaderMaterial>(null);
  const { camera, pointer, gl } = useThree();
  const tmp = useMemo(() => ({ v: new THREE.Vector3(), dir: new THREE.Vector3() }), []);

  const geometry = useMemo(() => {
    const rand = seeded(7);
    const pos = new Float32Array(count * 3);
    const seed = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (rand() - 0.5) * 18;
      pos[i * 3 + 1] = 0.3 + rand() * 4.5;
      pos[i * 3 + 2] = 10 - rand() * 185;
      seed[i] = rand();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector3(0, -100, 0) },
      uPixelRatio: { value: 1 },
      uColor: { value: new THREE.Color("#d9ec6f") },
    }),
    []
  );

  useFrame((state) => {
    const m = material.current;
    if (!m) return;
    m.uniforms.uTime.value = state.clock.elapsedTime;
    m.uniforms.uPixelRatio.value = gl.getPixelRatio() * 18;
    // Project the cursor ~7 units into the scene.
    tmp.v.set(pointer.x, pointer.y, 0.5).unproject(camera);
    tmp.dir.copy(tmp.v).sub(camera.position).normalize();
    m.uniforms.uMouse.value.copy(camera.position).addScaledVector(tmp.dir, 7);
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={material}
        vertexShader={vertex}
        fragmentShader={fragment}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
