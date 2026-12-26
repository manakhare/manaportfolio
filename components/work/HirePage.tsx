import Link from "next/link";
import { getJob, profile, services } from "@/lib/content";
import TornPage, { Cuts, Section } from "./TornPage";

// What Mana can be hired for, with the work that shows it. One page for every
// role, so nobody has to guess which one to read.
export default function HirePage({ inSheet = false }: { inSheet?: boolean }) {
  const { cuts } = getJob("lucio-ai")!;
  const linkedin = profile.socials.find((s) => s.label === "LinkedIn")!;
  return (
    <TornPage kind="hire" ink="#2f6f8f" seed={23} home="/" next={{ href: "/contact", label: "Next step", title: "Say hi" }} inSheet={inSheet}>
      <header>
        <p className="tear-cat">Open to work</p>
        <h1 className="page-title">Hire me</h1>
        <p className="tear-tagline">Web, mobile, full-stack and AI work, from Bengaluru</p>
        <p className="tear-summary">
          I&rsquo;m Mana, a creative full-stack developer. I&rsquo;ve spent three years building production software, most recently at Lucio AI. I&rsquo;m open to full-time roles and freelance projects.
        </p>
        <p className="tear-links">
          <a href={`mailto:${profile.email}`} className="page-pill">
            Email me
          </a>
          <a href={profile.resume} className="page-pill">
            Resume (PDF)
          </a>
          <a href={linkedin.href} target="_blank" rel="noreferrer" className="page-pill">
            LinkedIn
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </header>

      <Section title="What I can do for you" wide>
        <ul className="hire">
          {services.map((s) => (
            <li key={s.role}>
              <h3>{s.role}</h3>
              <p>{s.text}</p>
              <ul>
                {s.proof.map((x) => (
                  <li key={x.href}>
                    {inSheet ? (
                      <Link href={x.href} replace scroll={false}>
                        {x.label}
                      </Link>
                    ) : (
                      <a href={x.href}>{x.label}</a>
                    )}
                    : {x.fact}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </Section>

      {cuts ? (
        <Section title="Before and after, at Lucio AI">
          <Cuts items={cuts} />
        </Section>
      ) : null}
    </TornPage>
  );
}
