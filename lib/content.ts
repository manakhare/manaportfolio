// All portfolio content lives here: the scrapbook, the shortcut page, the SEO
// metadata, the JSON-LD and /llms.txt all read from this one source.
// Anything marked TODO is waiting for real details.

// TODO: replace with the real domain once it's bought; canonical URLs, the
// sitemap and Open Graph images are all built from it.
export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://manakhare.com",
  locale: "en_IN",
};

export type ProjectCategory = "Product" | "Concept" | "3D" | "Full-stack";

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  tagline: string;
  summary: string;
  year: string;
  role: string[];
  stack: string[];
  links: { label: string; href: string }[];
  deployed: boolean; // false = shown through a screen recording
  video?: string; // /assets/video/<slug>.mp4
  poster?: string;
  architecture: string;
  decisions: { choice: string; why: string }[];
  caseStudy?: { sections: { heading: string; body: string[] }[] };
}

export const profile = {
  name: "Mana Khare",
  shortName: "Mana",
  role: "Creative Developer",
  location: "Bengaluru, India",
  disciplines: ["Design", "Product", "Full-stack", "Deployment"],
  // One answer-first sentence: used as the meta description and the first line
  // answer engines and LLMs see.
  summary:
    "Mana Khare is a creative developer in Bengaluru, India, who takes products from the first question to the thing that ships: product thinking, design, full-stack code and deployment.",
  intro:
    "I design, plan, build and ship, usually all on my own. Engineer by trade, product thinker by habit, happiest with my feet in the sand.",
  bio: [
    "I'm Mana, a creative developer who carries an idea the whole way: from the first question and the product thinking, through design and full-stack code, to the moment it goes live.",
    "I've spent three years building production software, most recently at Lucio AI. There I led an AI-powered Microsoft Word add-in that cut 400-page legal reviews from 11 minutes to 12 seconds, built role-based access across the stack, and shaped a design system from the ground up.",
    "Off the clock I'm usually near the sea, reading, or collecting small things for a scrapbook, which is more or less what this site is.",
  ],
  // Short lines for the hand-written notes in the scrapbook.
  notes: {
    currently: "currently: building my own products, one page at a time",
  },
  email: "manakhare5@gmail.com",
  resume: "/resume.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/" }, // TODO: profile URL
    { label: "LinkedIn", href: "https://www.linkedin.com/" }, // TODO: profile URL
  ],
  skills: {
    Frontend: ["React", "Next.js", "TypeScript", "Redux", "Tailwind", "MUI", "Three.js"],
    Backend: ["Node.js", "Express", "Hono", "PostgreSQL", "MongoDB", "Redis"],
    "AI & tooling": ["Claude Code", "Vercel AI SDK", "Mastra", "Agentic AI"],
    "Cloud & shipping": ["AWS", "Docker", "Cloudflare Workers", "GitHub Actions", "CI/CD"],
  },
};

// Shown as growth rings inside the hollow tree (first = innermost, earliest).
export const history = [
  {
    year: "2019–23",
    title: "B.Tech, Computer Science",
    detail: "Lakshmi Narain College of Technology, Bhopal. Graduated with a CGPA of 8.91.",
  },
  {
    year: "2022",
    title: "Intern, Carwale",
    detail: "Designed and built a full-stack quarterly evaluation platform (ASP.NET Core, React, SQL) used by 60%+ of employees.",
  },
  {
    year: "2023–25",
    title: "Associate Software Engineer, Accenture",
    detail: "Built a full-stack team dashboard in React, Node and Express; cut load times by 40% and manual sorting by 30%.",
  },
  {
    year: "2025–26",
    title: "Frontend Software Engineer, Lucio AI",
    detail:
      "Led an AI Word add-in for legal review (11 min → 12 s), built project-level RBAC, sped up AI workflows by 80%, cut the bundle by 76%, and built the design system.",
  },
  {
    year: "Now",
    title: "Creative developer",
    detail: "Designing, building and shipping my own products, from 3D sites to SmartCook, an AI kitchen OS.",
  },
];

// "Quick answers": short, factual Q&A shown on the site and published as
// FAQPage structured data for answer engines. TODO: add availability once decided.
export const faq: { q: string; a: string }[] = [
  { q: "Who is Mana Khare?", a: profile.summary },
  {
    q: "What does Mana build?",
    a: "Products end to end: web apps, AI tools and interactive 3D websites. At Lucio AI she led an AI-powered Word add-in that cut 400-page legal reviews from 11 minutes to 12 seconds, and she recently designed SmartCook, an AI kitchen OS for Indian households.",
  },
  {
    q: "What is Mana's tech stack?",
    a: `Frontend: ${profile.skills.Frontend.join(", ")}. Backend: ${profile.skills.Backend.join(", ")}. AI: ${profile.skills["AI & tooling"].join(", ")}. Shipping: ${profile.skills["Cloud & shipping"].join(", ")}.`,
  },
  { q: "Where is Mana based?", a: `${profile.location}.` },
  {
    q: "How can I contact Mana?",
    a: `Email ${profile.email}. Her resume is at ${site.url}${profile.resume}.`,
  },
];

const tbd = "TODO: details coming soon.";

export const projects: Project[] = [
  {
    slug: "smartcook",
    title: "SmartCook",
    category: "Product",
    tagline: "An AI kitchen OS for Indian households",
    summary:
      "SmartCook ends the daily “what do we cook?” chain in Indian homes, coordinating meals in any language between busy homeowners and the domestic cooks who feed them. I took it from research to a specced, designed, demo-ready product at the Google AI & Cloud Startup Buildathon.",
    year: "2026",
    role: ["Product lead", "Research", "UX & hi-fi design", "Technical spec"],
    stack: ["React Native", "Google Cloud Run", "Firestore", "Gemini (multimodal + Live)", "ONDC"],
    links: [],
    deployed: false,
    architecture:
      "A React Native client on a serverless Google Cloud backend (Cloud Run, Firestore, Pub/Sub, Cloud Scheduler). Gemini via Vertex AI powers fridge-to-recipe and the live voice Cook Mode, recipes are grounded in a curated corpus (RAG) with nutrition from a food database, and missing groceries go into a cart on ONDC's open commerce rails.",
    decisions: [
      {
        choice: "Lead with voice-first Cook Mode, not the fridge scan",
        why: "Every team would build the scan. Hands-free, vernacular voice for cooks who can't use text-heavy apps is the defensible, research-backed edge.",
      },
      {
        choice: "Order on ONDC, not a Blinkit/Zepto API",
        why: "There is no public quick-commerce ordering API. ONDC keeps checkout in-app, is compliant, and is a stronger story than scraping.",
      },
      {
        choice: "Generation-first, but grounded recipes",
        why: "A fixed recipe API can't cover regional Indian cuisine, and pure generation hallucinates. Grounding gives both coverage and trust.",
      },
      {
        choice: "Set demo fidelity per feature, and say so",
        why: "A believable, reliable demo beats an over-scoped one that breaks live. Being honest about what was simulated built credibility.",
      },
    ],
    caseStudy: {
      sections: [
        {
          heading: "The problem",
          body: [
            "Every evening a busy urban household asks the same question: what do we cook tonight? The homeowner works out a meal from what's in the fridge, finds missing ingredients too late, and juggles family health goals in the middle of a working day.",
            "The cook is left guessing the menu, loses time when a staple runs out mid-prep, and can't use English-first recipe apps because of language and literacy barriers. Recipe apps assume one literate person cooking for themselves; quick-commerce apps solve buying, not deciding. Nothing bridges the person who plans and the person who cooks.",
          ],
        },
        {
          heading: "Research and the key insight",
          body: [
            "I validated the problem with a two-audience survey: one for homeowners and one for cooks, run verbally for cooks because the whole premise is that they struggle with text.",
            "The insight that shaped everything: the buyer and the person in the kitchen have opposite interface needs. The homeowner wants a visual planner they can act on in ten seconds between meetings; the cook wants a hands-free, voice-first assistant in their own language. That turned “another recipe app” into a coordination layer with two role-based experiences.",
          ],
        },
        {
          heading: "Strategy and prioritization",
          body: [
            "The original idea had ten features. On a days-long sprint, ten half-built features lose to one that works, so the hardest PM work was cutting. I ranked features on how novel and defensible they were and how central they were to the core loop.",
            "Hero: voice-first Cook Mode and async cook dispatch. Table stakes: snap-fridge-to-recipe and the virtual pantry. Vision only: the auto-cart ordering agent. Deferred: leftover remix, a full dietary-guardrail engine, multi-city rollout. A phased roadmap (pilot → growth → platform) meant “not now” never meant “never”.",
          ],
        },
        {
          heading: "Goals and metrics",
          body: [
            "Sprint goal: prove the core loop end to end, where a household plans a meal from its pantry and a cook runs it hands-free by voice, reliably enough to demo live.",
            "In market I'd track weekly active households, meals run through Cook Mode, food-waste alerts acted on, free-to-premium conversion, and above all grocery value influenced, because SmartCook monetizes the purchase intent it sits on.",
          ],
        },
        {
          heading: "Execution",
          body: [
            "I drove it from idea to demo through a deliberate chain: a PRD (personas, goals, non-goals, acceptance criteria, MVP-vs-vision boundary), a technical spec with architecture, data model and security, and a full hi-fi design set for both roles in one visual system.",
            "I set an explicit demo bar per feature: Cook Mode and fridge-to-recipe fully real, ordering on an ONDC sandbox or controlled simulation, bill scan scripted. Nothing fragile on stage, and the production path stayed intact in the spec.",
          ],
        },
        {
          heading: "Outcome and reflections",
          body: [
            "Delivered: a validated problem and insight, a prioritized MVP and roadmap, the PRD, spec and hi-fi designs, a working core loop with a rehearsed 3-minute demo, and a layered business model (quick-commerce affiliate, freemium, B2B2C) priced for India. TODO: add survey numbers and the buildathon result.",
            "Cutting scope was the highest-leverage decision. Next I'd run the survey earlier and larger, pressure-test ONDC sooner, then pilot with 20–50 households in one city.",
          ],
        },
      ],
    },
  },
  {
    slug: "real-estate-3d",
    title: "Real-Estate in 3D",
    category: "3D",
    tagline: "Walk through every room before you visit",
    summary: "A 3D real-estate site where visitors travel from room to room. TODO: full description.",
    year: "2026",
    role: ["Design", "3D", "Full-stack"],
    stack: ["TODO"],
    links: [],
    deployed: false,
    architecture: tbd,
    decisions: [],
  },
  {
    slug: "comet-reimagined",
    title: "Comet, Reimagined",
    category: "3D",
    tagline: "A 3D take on a sneaker storefront",
    summary: "A reimagined shoe store where the sneakers are 3D objects you can explore. TODO: full description.",
    year: "2026",
    role: ["Design", "3D", "Frontend"],
    stack: ["TODO"],
    links: [],
    deployed: false,
    architecture: tbd,
    decisions: [],
  },
  {
    slug: "real-estate-scroll",
    title: "Real-Estate Scroll Story",
    category: "Concept",
    tagline: "Scroll to imagine the estate",
    summary: "A concept site where scrolling reveals AI-generated views of the estate, so buyers get a feel for the place. TODO: full description.",
    year: "2026",
    role: ["Design", "Frontend"],
    stack: ["TODO"],
    links: [],
    deployed: false,
    architecture: tbd,
    decisions: [],
  },
  {
    slug: "bakery",
    title: "Bakery Concept",
    category: "Concept",
    tagline: "A bakery site with a twist",
    summary: "A concept website for a bakery. TODO: full description.",
    year: "2026",
    role: ["Design", "Frontend"],
    stack: ["TODO"],
    links: [],
    deployed: false,
    architecture: tbd,
    decisions: [],
  },
  {
    slug: "commitment-tracker",
    title: "Commitment Tracker",
    category: "Full-stack",
    tagline: "Keep the promises you make",
    summary: "A web app for tracking commitments. TODO: full description.",
    year: "2026",
    role: ["Product", "Design", "Full-stack"],
    stack: ["TODO"],
    links: [],
    deployed: false,
    architecture: tbd,
    decisions: [],
  },
  {
    slug: "medium-clone",
    title: "Blogging Platform",
    category: "Full-stack",
    tagline: "A Medium-style blog on the edge",
    summary:
      "A Medium-like blogging platform with JWT authentication, role-based access control and cost-efficient serverless scaling on Cloudflare Workers, plus a Vitest suite covering key components and the auth flow.",
    year: "2025",
    role: ["Full-stack"],
    stack: ["React", "TypeScript", "Vite", "Hono", "Cloudflare Workers", "Vitest"],
    links: [], // TODO: GitHub link
    deployed: false,
    architecture:
      "A React + TypeScript (Vite) frontend talking to a Hono API on Cloudflare Workers. Auth uses JWTs with role-based access control; the serverless backend scales with traffic at very low cost. TODO: database details.",
    decisions: [
      {
        choice: "Hono on Cloudflare Workers instead of a Node server",
        why: "Serverless at the edge scales automatically and costs almost nothing at low traffic. TODO: confirm or expand.",
      },
    ],
  },
  {
    slug: "zapier-clone",
    title: "Automation Builder",
    category: "Full-stack",
    tagline: "A Zapier-style workflow engine",
    summary: "A Zapier-like automation platform: triggers, actions and workflows. TODO: full description.",
    year: "2026",
    role: ["Full-stack"],
    stack: ["TODO"],
    links: [],
    deployed: false,
    architecture: tbd,
    decisions: [],
  },
];

export function getProject(slug: string) {
  return projects.find((p) => p.slug === slug);
}
