import Image from "next/image";
import { Washi } from "@/components/book/Decor";
import { categoryOf, projects, type Layer, type Project, type Screens, type Shot } from "@/lib/projects";
import TornPage, { Pairs, Section, Stack } from "./TornPage";

// One project, on its torn-out page.

function Taped({ shot, tone, priority, sizes, r = 0 }: { shot: Shot; tone: string; priority?: boolean; sizes: string; r?: number }) {
  return (
    <figure className="taped" style={{ rotate: `${r}deg` }}>
      <Washi x="50%" y="-12px" w={15} r={-2} tone={tone} pattern="stripes" style={{ marginLeft: "calc(-7.5 * var(--u))" }} />
      <Image src={shot.src} alt={shot.alt} width={shot.width} height={shot.height} sizes={sizes} loading={priority ? "eager" : undefined} />
    </figure>
  );
}

// The recording costs nothing until someone presses play (preload="none").
function Film({ title, video }: { title: string; video: NonNullable<Project["video"]> }) {
  return (
    <div className="film film-big">
      <video controls width={1280} height={606} playsInline preload="none" poster={video.poster} src={video.src} aria-label={`Screen recording of ${title}`} />
    </div>
  );
}

// Phone screens in a row. A numbered group is one thing happening in order.
function Phones({ group: g }: { group: Screens }) {
  const List = g.steps ? "ol" : "ul";
  return (
    <Section title={g.heading} wide>
      <p>{g.intro}</p>
      <List className={`phones ${g.steps ? "is-steps" : ""}`}>
        {g.items.map((x) => (
          <li key={x.title}>
            <Image src={x.shot.src} alt={x.shot.alt} width={x.shot.width} height={x.shot.height} sizes="(max-width: 700px) 44vw, 280px" />
            <h3>{x.title}</h3>
            <p>{x.text}</p>
          </li>
        ))}
      </List>
    </Section>
  );
}

function Architecture({ layers, text }: { layers: Layer[]; text?: string }) {
  return (
    <>
      {text ? <p>{text}</p> : null}
      <ol className="arch">
        {layers.map((l) => (
          <li key={l.label}>
            {l.via ? <p className="arch-via">{l.via}</p> : null}
            <div className="arch-layer">
              <h3>{l.label}</h3>
              <ul>
                {l.parts.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

export default function ProjectPage({ project: p, inSheet = false }: { project: Project; inSheet?: boolean }) {
  const cat = categoryOf(p);
  const next = projects[(projects.indexOf(p) + 1) % projects.length];
  const decisions = p.decisions.length ? (
    <Section title="Choices, and why">
      <Pairs items={p.decisions.map((d) => ({ t: d.choice, d: d.why }))} />
    </Section>
  ) : null;
  const architecture = p.layers ? (
    <Section title="How it fits together" wide>
      <Architecture layers={p.layers} text={p.architecture} />
    </Section>
  ) : null;
  // A recording opens the page in place of the cover picture.
  const [first, ...rest] = p.shots ?? [];
  const cover = p.video ? undefined : first;

  return (
    <TornPage kind={p.category.toLowerCase()} ink={cat.ink} seed={p.slug.length * 7 + 5} home="/work" next={{ href: `/case-studies/${next.slug}`, label: "Next project", title: next.title }} inSheet={inSheet}>
        <header>
          <p className="tear-cat">{cat.short}</p>
          <h1 className="page-title">{p.title}</h1>
          <p className="tear-tagline">{p.tagline}</p>
          <p className="tear-summary">{p.summary}</p>
          <dl className="tear-facts">
            <div>
              <dt>Year</dt>
              <dd>{p.year}</dd>
            </div>
            <div>
              <dt>My part</dt>
              <dd>{p.role.join(", ")}</dd>
            </div>
          </dl>
          {p.links.length ? (
            <p className="tear-links">
              {p.links.map((l) => (
                <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="page-pill">
                  {l.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ))}
            </p>
          ) : null}
        </header>

        {p.highlights ? (
          <ul className="tear-notes">
            {p.highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        ) : null}

        {p.video ? <Film title={p.title} video={p.video} /> : null}

        {p.screens?.map((g) => (
          <Phones key={g.heading} group={g} />
        ))}

        {cover || rest.length ? (
          <div className="tear-shots">
            {cover ? <Taped shot={cover} tone="peach" priority sizes="(max-width: 1100px) 92vw, 920px" r={-0.5} /> : null}
            {rest.length ? (
              <div className={rest.length > 1 ? "is-pair" : ""}>
                {rest.map((s, i) => (
                  <Taped key={s.src} shot={s} tone={i ? "mint" : "blue"} sizes="(max-width: 700px) 92vw, 450px" r={i ? -0.9 : 1} />
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        {p.idea ? (
          <Section title="What makes it different" wide>
            <Pairs items={p.idea.map((x) => ({ t: x.heading, d: x.body }))} />
          </Section>
        ) : null}

        {p.features ? (
          <Section title="What it does" wide>
            <div className={p.features.length > 1 ? "tear-features" : "tear-features is-one"}>
              {p.features.map((f, i) => (
                <div key={f.group ?? i}>
                  {f.group ? <h3>{f.group}</h3> : null}
                  <ul>
                    {f.items.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Section>
        ) : null}

        {p.caseStudy ? (
          <details className="tear-more">
            <summary>
              <span className="when-closed">Read the whole case study</span>
              <span className="when-open">Show the short version</span>
            </summary>
            {p.caseStudy.sections.map((s) => (
              <Section key={s.heading} title={s.heading}>
                {s.body.map((t) => (
                  <p key={t}>{t}</p>
                ))}
              </Section>
            ))}
            {architecture}
            {decisions}
          </details>
        ) : (
          <>
            {architecture}
            {p.flow ? (
              <Section title={p.flow.title}>
                <ol className="tear-steps">
                  {p.flow.steps.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ol>
              </Section>
            ) : null}
            {decisions}
          </>
        )}

        <Section title={p.stackLabel ?? "Built with"}>
          <Stack items={p.stack} />
        </Section>

        {p.note ? <p className="tear-note">{p.note}</p> : null}

    </TornPage>
  );
}
