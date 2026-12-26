"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

// The WebGL beach and book load after the page's HTML: the painted poster
// (CSS background) and the real text are already on screen before this runs.
const Scene = dynamic(() => import("./Scene"), { ssr: false });

// Some browsers can't draw 3D (WebGL blocked or missing). The scene throws
// there; leave it out and the pages carry on over the painted beach.
class WithoutIt extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default function BeachCanvas() {
  return (
    <div aria-hidden className="absolute inset-0">
      <WithoutIt>
        <Scene />
      </WithoutIt>
    </div>
  );
}
