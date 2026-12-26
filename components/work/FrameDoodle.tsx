import type { ReactNode } from "react";

// A little ink drawing for each full-stack project's film frame, shown until
// there is a still from its recording.
const drawings: Record<string, ReactNode> = {
  // a lantern in the garden
  "commitment-tracker": <path d="M32 6 V12 M24 12 H40 L44 20 H20 Z M22 20 L24 44 H40 L42 20 M20 44 H44 M32 38 C 26 34, 28 28, 32 25 C 36 28, 38 34, 32 38 Z M8 56 C 10 48, 9 44, 6 40 M8 50 C 12 48, 14 45, 14 42 M56 56 C 54 49, 55 45, 58 41 M56 51 C 52 49, 51 46, 51 43" />,
  // one trigger, then the steps after it
  whizz: <path d="M18 6 L8 26 H17 L13 42 L28 20 H19 L24 6 Z M30 24 H40 M36 20 L40 24 L36 28 M43 17 H58 V31 H43 Z M50 31 V42 M46 38 L50 42 L54 38 M43 45 H58 V58 H43 Z" />,
  // two people talking
  "let-us-chat": <path d="M6 10 H40 V32 H20 L12 40 V32 H6 Z M14 18 H32 M14 24 H26 M46 24 H58 V46 H52 V54 L44 46 H28 V38" />,
  // a page and a pen
  "medium-clone": <path d="M10 8 H40 V56 H10 Z M17 18 H33 M17 26 H33 M17 34 H27 M56 14 L36 44 L34 52 L41 48 L60 18 Z" />,
};

export default function FrameDoodle({ slug }: { slug: string }) {
  return (
    <svg aria-hidden className="frame-doodle" viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {drawings[slug]}
    </svg>
  );
}
