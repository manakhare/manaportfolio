import * as THREE from "three";

// DOM labels pinned to 3D points. DOM components register an element by id;
// 3D components call placeAnchor every frame to move it over their position.
// (Plain DOM is more reliable than drei <Html>, which creates a React root per label.)
export const anchorEls = new Map<string, HTMLElement>();

export function registerAnchor(id: string) {
  return (el: HTMLElement | null) => {
    if (el) anchorEls.set(id, el);
    else anchorEls.delete(id);
  };
}

const v = new THREE.Vector3();

export function placeAnchor(id: string, world: THREE.Vector3, camera: THREE.Camera, size: { width: number; height: number }, show = true) {
  const el = anchorEls.get(id);
  if (!el) return;
  v.copy(world).project(camera);
  // Hidden when its point is behind the camera or off the side of the screen
  // (on phones, edge projects are reached through the list instead).
  const visible = show && v.z > -1 && v.z < 1 && Math.abs(v.x) < 1.02;
  el.style.visibility = visible ? "visible" : "hidden";
  if (!visible) return;
  // Keep the whole label on screen when its point is near an edge.
  const half = el.offsetWidth / 2 + 8;
  const x = THREE.MathUtils.clamp((v.x * 0.5 + 0.5) * size.width, half, Math.max(half, size.width - half));
  const y = (-v.y * 0.5 + 0.5) * size.height;
  el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
}
