import Link from "next/link";
import Spread from "@/components/book/Spread";
import { Bow, Label, PaperClip, Tag } from "@/components/book/Decor";
import PhotoArea from "@/components/book/PhotoArea";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import WriteToMe from "@/components/book/WriteToMe";
import { art, photos } from "@/lib/assets";
import { profile } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("contact");
export const metadata = pageMeta({ title: def.title, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;
const fromRight = (n: number) => `calc(100% - ${n} * var(--u))`;
const fromBottom = fromRight;
// Only social links that point at a real profile (placeholders are skipped).
const socials = profile.socials.filter((s) => new URL(s.href).pathname.length > 1);

export default function ContactSpread() {
  return (
    <Spread
      id="contact"
      papers={["wash", "lined"]}
      left={
        <>
          <Tag x="62%" y="5%" r={6}>
            write to me!
          </Tag>
          <div className="page-inner">
            <p className="kicker">A postcard back</p>
            <h1 id="contact-title" className="page-title" style={{ marginTop: u(1.5), ["--hl" as string]: "#8fc7cf" }}>
              Say hi
            </h1>
            <p className="page-lede" style={{ marginTop: u(2), maxWidth: u(84) }}>
              Have an idea, a role or a question? Write to me.
            </p>
            <a href={`mailto:${profile.email}`} className="hand text-2xl break-all underline decoration-2 underline-offset-4" style={{ marginTop: u(3) }}>
              {profile.email}
            </a>
            <p className="page-text" style={{ marginTop: u(2) }}>
              Based in {profile.location}.
            </p>
            <nav aria-label="Elsewhere" className="flex flex-wrap" style={{ marginTop: u(3), gap: u(2) }}>
              <a href={profile.resume} className="page-pill">
                Resume (PDF)
              </a>
              {socials.map((s) => (
                <a key={s.label} href={s.href} className="page-pill" target="_blank" rel="noreferrer">
                  {s.label} ↗
                </a>
              ))}
              <Link href="/shortcut" className="page-pill">
                Everything on one page
              </Link>
            </nav>
            <PhotoArea need={62} needN={80}>
              <Sticker {...art.bottle} x="7%" b={4} w={13} r={14} d={0.5} />
              <Sticker {...art.stamp} x="27%" b={12} w={19} r={-8} d={0.3} n={{ x: "18%", b: 34, w: 18 }} />
              <Polaroid {...photos.peace} x={fromRight(49)} b={3} w={44} r={5} d={0.4} caption="see you soon" eager n={{ x: fromRight(60), w: 56 }} />
              <Bow x={fromRight(52)} y={fromBottom(62)} w={14} r={-14} z={3} n={{ x: fromRight(64), y: fromBottom(78) }} />
            </PhotoArea>
          </div>
        </>
      }
      right={
        <>
          <div className="page-inner justify-center">
            <WriteToMe email={profile.email} />
          </div>
          <PaperClip x="84%" y="12%" w={4} r={-6} z={2} />
          <Label n={{ hide: true }} x="54%" y="90%" r={-3} tone="cream">
            Write back soon
          </Label>
          <Sticker {...art.rose} className="needs-height" x="82%" y="74%" w={13} r={-10} d={0.5} n={{ hide: true }} />
          <Sticker {...art.seagull} className="needs-height" x="8%" y="80%" w={16} d={0.6} n={{ hide: true }} />
        </>
      }
    />
  );
}
