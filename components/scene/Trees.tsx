"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { seeded } from "@/lib/quality";

// Placeholder forest: instanced dark trunks and canopies that line the path.
// Painted tree layers will replace/augment these once art is generated.
export default function Trees({
  zFrom,
  zTo,
  count,
  clearing = 2.6,
  spread = 16,
  seed = 3,
}: {
  zFrom: number;
  zTo: number;
  count: number;
  clearing?: number;
  spread?: number;
  seed?: number;
}) {
  const trunks = useRef<THREE.InstancedMesh>(null);
  const crowns = useRef<THREE.InstancedMesh>(null);

  const data = useMemo(() => {
    const rand = seeded(seed);
    return Array.from({ length: count }, () => {
      const side = rand() < 0.5 ? -1 : 1;
      const x = side * (clearing + Math.pow(rand(), 0.8) * spread);
      const z = zFrom + (zTo - zFrom) * rand();
      const h = 7 + rand() * 9;
      const r = 0.25 + rand() * 0.55;
      return { x, z, h, r, crown: 2 + rand() * 2.5, tilt: (rand() - 0.5) * 0.12 };
    });
  }, [count, clearing, spread, zFrom, zTo, seed]);

  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    data.forEach((t, i) => {
      e.set(t.tilt, 0, t.tilt * 0.5);
      q.setFromEuler(e);
      m.compose(new THREE.Vector3(t.x, t.h / 2, t.z), q, new THREE.Vector3(t.r, t.h, t.r));
      trunks.current?.setMatrixAt(i, m);
      m.compose(new THREE.Vector3(t.x, t.h + t.crown * 0.3, t.z), q, new THREE.Vector3(t.crown, t.crown * 1.4, t.crown));
      crowns.current?.setMatrixAt(i, m);
    });
    if (trunks.current) trunks.current.instanceMatrix.needsUpdate = true;
    if (crowns.current) crowns.current.instanceMatrix.needsUpdate = true;
  }, [data]);

  return (
    <group>
      <instancedMesh ref={trunks} args={[undefined, undefined, data.length]}>
        <cylinderGeometry args={[0.7, 1, 1, 7]} />
        <meshStandardMaterial color="#120d09" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={crowns} args={[undefined, undefined, data.length]}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial color="#0b1a10" roughness={1} flatShading />
      </instancedMesh>
    </group>
  );
}
