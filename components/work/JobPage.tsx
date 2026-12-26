import { jobs, type Job } from "@/lib/content";
import TornPage, { Cuts, Pairs, Section, Stack } from "./TornPage";

// One job from the Journey spread. Its ticket, full size, then what happened
// on the trip.

const inks = ["#a2602f", "#4d6b34", "#b0412a"]; // the ticket stubs' colours, dark enough to read

export default function JobPage({ job: j, inSheet = false }: { job: Job; inSheet?: boolean }) {
  const i = jobs.indexOf(j);
  const next = jobs[(i + 1) % jobs.length];
  return (
    <TornPage kind="job" ink={inks[i % inks.length]} seed={j.slug.length * 9 + 3} home="/journey" next={{ href: `/journey/${next.slug}`, label: "Next ticket", title: next.company }} inSheet={inSheet}>
      <header>
        <h1 className="page-title">{j.company}</h1>
        <p className="tear-tagline">{j.role}</p>
        <div className="pass">
          <p className="pass-trip">
            <span>{j.start}</span>
            <svg aria-hidden viewBox="0 0 120 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 17 C 24 17, 34 16, 46 13" strokeDasharray="5 6" />
              <path d="M50 14 L78 3 L64 21 L60 15 Z M60 15 L78 3" />
              <path d="M82 11 C 94 13, 104 17, 117 17" strokeDasharray="5 6" />
            </svg>
            <span className="sr-only"> to </span>
            <span>{j.end}</span>
          </p>
          <p className="pass-stub">{j.place}</p>
        </div>
        <p className="tear-summary">{j.summary}</p>
      </header>

      {j.cuts ? (
        <Section title="Before and after">
          <Cuts items={j.cuts} />
        </Section>
      ) : null}

      <Section title="What I did" wide>
        <Pairs items={j.did.map((x) => ({ t: x.title, d: x.text }))} />
      </Section>
      <Section title="Worked with">
        <Stack items={j.tools} />
      </Section>
    </TornPage>
  );
}
