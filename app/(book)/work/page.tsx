import Link from "next/link";
import { Doodle, Label } from "@/components/book/Decor";
import Sticker from "@/components/book/Sticker";
import { art } from "@/lib/assets";
import Spread from "@/components/book/Spread";
import { projects, type Project } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("work");
export const metadata = pageMeta({ title: def.title, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;
const stampInk: Record<Project["category"], string> = { Product: "#b0412a", "3D": "#2f6f8f", Concept: "#7a4f9a", "Full-stack": "#4d6b34" };
const tilts = [-2.5, 1.8, 1.2, -1.6];

// Each project is a postcard; the whole card opens its case study.
function Postcards({ items }: { items: Project[] }) {
  return (
    <ul className="grid flex-1 grid-cols-2" style={{ gap: u(3.4), minHeight: 0 }}>
      {items.map((p, i) => (
        <li key={p.slug} className="postcard" style={{ rotate: `${tilts[i % tilts.length]}deg` }}>
          <span className="stamp" style={{ color: stampInk[p.category] }}>
            {p.category}
          </span>
          <h3>
            <Link href={`/case-studies/${p.slug}`}>{p.title}</Link>
          </h3>
          <p>{p.tagline}</p>
        </li>
      ))}
    </ul>
  );
}

export default function WorkSpread() {
  return (
    <Spread
      id="work"
      papers={["stars", "kraft"]}
      left={
        <>
        <Label x="58%" y="8%" r={4} tone="blue" n={{ y: "0.5%" }}>
          Selected work
        </Label>
        <Doodle kind="sparkle" x="91%" y="13%" w={5} n={{ hide: true }} />
        <Sticker {...art.starfish} x="85%" y="88%" w={11} r={20} d={0.6} />
        <div className="page-inner">
          <p className="kicker">Postcards from the desk</p>
          <h1 id="work-title" className="page-title" style={{ marginTop: u(1.5), ["--hl" as string]: "#a9c9e4" }}>
            Work
          </h1>
          <p className="page-lede" style={{ marginTop: u(1.5), marginBottom: u(4) }}>
            Products, 3D sites and full-stack builds.
          </p>
          <Postcards items={projects.slice(0, 4)} />
        </div>
        </>
      }
      right={
        <>
        <Sticker {...art.bow} x="87%" y="-4%" w={9} r={14} d={0.4} z={3} n={{ hide: true }} />
        <div className="page-inner">
            <Postcards items={projects.slice(4, 8)} />
            <p className="flex flex-wrap items-center justify-between" style={{ marginTop: u(4), gap: u(2) }}>
              <span className="hand text-xl">
                tap a card for the full story
              </span>
              <Link href="/shortcut#work" className="page-pill">
                All on one page
              </Link>
            </p>
        </div>
        </>
      }
    />
  );
}
