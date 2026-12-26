import Image from "next/image";
import Link from "next/link";
import { Label, PaperClip, Washi } from "@/components/book/Decor";
import Sticker from "@/components/book/Sticker";
import Spread from "@/components/book/Spread";
import FrameDoodle from "@/components/work/FrameDoodle";
import { art } from "@/lib/assets";
import { projectsIn, type Project } from "@/lib/projects";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("work");
export const metadata = pageMeta({ title: def.seoTitle, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;
const href = (p: Project) => `/case-studies/${p.slug}`;

// Three kinds of work, three kinds of things kept in a scrapbook: a case file,
// taped-in prints and a strip of film. Each one opens its project's page.
// data-tear marks what the page grows out of.
export default function WorkSpread() {
  const [smartcook] = projectsIn("Product");
  return (
    <Spread
      id="work"
      papers={["stars", "kraft"]}
      left={
        <>
          <Label x="60%" y="7%" r={4} tone="blue" n={{ x: "56%", y: "2%" }}>
            Selected work
          </Label>
          <div className="page-inner">
            <h1 id="work-title" className="page-title" style={{ ["--hl" as string]: "#a9c9e4" }}>
              Work
            </h1>
            <p className="page-lede" style={{ marginTop: u(2) }}>
              Pick something and I&rsquo;ll tear out its page.
            </p>
            <h2 className="work-kind" style={{ marginTop: u(4) }}>
              Product &amp; design
            </h2>
            <div className="case-file" data-tear>
              <div className="case-paper">
                <div className="case-head">
                  <h3>
                    <Link href={href(smartcook)} scroll={false}>
                      {smartcook.title}
                    </Link>
                  </h3>
                  <p className="case-tagline">{smartcook.tagline}</p>
                  <p className="case-open">open the case file</p>
                </div>
                <div className="case-notes">
                  <p>
                    <strong>The homeowner</strong> Let me plan dinner in ten seconds.
                  </p>
                  <p>
                    <strong>The cook</strong> Talk me through it, in my language.
                  </p>
                  <p>
                    <strong>The kitchen</strong> We&rsquo;re out of milk. It&rsquo;s in the cart.
                  </p>
                </div>
              </div>
              <PaperClip x="5%" y={u(-5.5)} w={4.4} r={-5} z={2} />
            </div>
          </div>
          <Sticker {...art.starfish} x="83%" y="88%" w={12} r={20} d={0.6} />
        </>
      }
      right={
        <>
          <div className="page-inner">
            <h2 className="work-kind">Concept websites</h2>
            <ul className="prints">
              {projectsIn("Concept").map((p, i) => (
                <li key={p.slug} className="print" data-tear>
                  <Washi x="50%" y="-3%" w={13} r={[-4, 3, -3][i]} pattern={(["stripes", "dots", "gingham"] as const)[i]} tone={["mint", "peach", "blue"][i]} style={{ marginLeft: u(-6.5) }} />
                  <div className={`print-photo is-${p.slug}`}>
                    <Image src={p.shots![0].src} alt="" fill sizes={i ? "(max-width: 767px) 42vw, 18vw" : "(max-width: 767px) 110vw, 44vw"} loading="eager" />
                  </div>
                  <h3>
                    <Link href={href(p)} scroll={false}>
                      {p.title}
                    </Link>
                  </h3>
                </li>
              ))}
            </ul>
            <h2 className="work-kind">Full-stack websites</h2>
            <ul className="film">
              {projectsIn("Full-stack").map((p) => (
                <li key={p.slug} className="frame" data-tear>
                  {p.thumb ? <Image src={p.thumb} alt="" fill sizes="(max-width: 767px) 24vw, 10vw" /> : <FrameDoodle slug={p.slug} />}
                  <h3>
                    <Link href={href(p)} scroll={false}>
                      {p.title}
                    </Link>
                  </h3>
                </li>
              ))}
            </ul>
          </div>
        </>
      }
    />
  );
}
