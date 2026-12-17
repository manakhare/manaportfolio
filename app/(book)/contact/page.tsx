import Link from "next/link";
import Spread from "@/components/book/Spread";
import { Bow, Label, PaperClip, Tag } from "@/components/book/Decor";
import Sticker, { Polaroid } from "@/components/book/Sticker";
import { art, photos } from "@/lib/assets";
import { faq, profile } from "@/lib/content";
import { pageMeta } from "@/lib/seo";
import { spreadById } from "@/lib/spreads";

const def = spreadById("contact");
export const metadata = pageMeta({ title: def.title, description: def.description, path: def.path });

const u = (n: number) => `calc(${n} * var(--u))`;
// Only social links that point at a real profile (placeholders are skipped).
const socials = profile.socials.filter((s) => new URL(s.href).pathname.length > 1);
const notes = [faq[1], faq[3]];
const noteColours = ["#fff3b8", "#dcebf7"];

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
          <Sticker {...art.bottle} x="80%" y="34%" w={10} r={14} d={0.5} />
          <div className="page-inner">
            <p className="kicker">A postcard back</p>
            <h1 id="contact-title" className="page-title" style={{ marginTop: u(1.5) }}>
              Say hi
            </h1>
            <p className="page-lede" style={{ marginTop: u(2), maxWidth: u(76) }}>
              Have an idea, a role or a question? Write to me.
            </p>
            <a href={`mailto:${profile.email}`} className="hand break-all underline decoration-2 underline-offset-4" style={{ marginTop: u(5), fontSize: `max(20px, ${u(6.4)})` }}>
              {profile.email}
            </a>
            <p className="page-text" style={{ marginTop: u(3) }}>
              Based in {profile.location}.
            </p>
            <nav aria-label="Elsewhere" className="flex flex-wrap" style={{ marginTop: u(4), gap: u(2) }}>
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
          </div>
          <Polaroid {...photos.peace} x="58%" y="58%" w={34} r={6} d={0.4} caption="see you soon" />
          <Bow x="53%" y="55%" w={12} r={-14} z={3} />
          <Sticker {...art.stamp} x="36%" y="72%" w={13} r={-8} d={0.3} />
        </>
      }
      right={
        <>
          <div className="page-inner">
            <h2 className="hand" style={{ fontSize: `max(22px, ${u(7)})` }}>
              quick answers
            </h2>
            <ul className="flex flex-col" style={{ marginTop: u(3), gap: u(3.2) }}>
              {notes.map((n, i) => (
                <li key={n.q} className="note" style={{ ["--note" as string]: noteColours[i], rotate: `${i % 2 ? 1.2 : -1.4}deg` }}>
                  <h3>{n.q}</h3>
                  <p>{n.a}</p>
                </li>
              ))}
            </ul>
          </div>
          <PaperClip x="84%" y="12%" w={4} r={-6} z={2} />
          <Label x="54%" y="90%" r={-3} tone="cream">
            Write back soon
          </Label>
          <Sticker {...art.rose} x="80%" y="66%" w={15} r={-10} d={0.5} />
          <Sticker {...art.seagull} x="8%" y="80%" w={16} d={0.6} />
        </>
      }
    />
  );
}
