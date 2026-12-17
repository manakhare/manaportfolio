"use client";

import dynamic from "next/dynamic";

// The WebGL beach and book load after the page's HTML: the painted poster
// (CSS background) and the real text are already on screen before this runs.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

export default function BeachCanvas() {
  return (
    <div aria-hidden className="absolute inset-0">
      <Scene />
    </div>
  );
}
