import type { CSSProperties, ReactNode } from "react";

// The part of a page left over under its writing, for photos and stickers. It
// takes whatever height remains, and the pieces inside are measured in its own
// unit: 1% of its width, or less when it is shallow. So an arrangement that is
// `need` units tall always fits, and never runs off the page on any screen.
// Place pieces with y (from the top) or b (from the bottom): in a tall area
// they spread apart, in a shallow one they sit side by side.
// needN: the arrangement's height on the one-page notepad, if different.
export default function PhotoArea({ need, needN = need, children }: { need: number; needN?: number; children: ReactNode }) {
  return (
    <div className="photo-area" style={{ "--need": need, "--need-n": needN } as CSSProperties}>
      {children}
    </div>
  );
}
