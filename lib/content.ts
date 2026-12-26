// All portfolio content lives here: the scrapbook, the shortcut page, the SEO
// metadata, the JSON-LD and /llms.txt all read from this one source.
// Anything marked TODO is waiting for real details.

// The live address. Canonical URLs, the sitemap and Open Graph images are all
// built from it, on previews too, so search engines only ever see this one.
export const site = {
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://manakhare.com",
  locale: "en_IN",
  // The home page's title in search results.
  title: "Mana Khare | Creative Full-Stack Developer in Bengaluru",
  // When the content last really changed: the sitemap and structured data say so.
  updated: "2026-12-26",
};

export const profile = {
  name: "Mana Khare",
  shortName: "Mana",
  role: "Creative Developer",
  location: "Bengaluru, India",
  disciplines: ["Design", "Product", "Full-stack", "Deployment"],
  // One answer-first sentence: used as the meta description and the first line
  // answer engines and LLMs see.
  summary:
    "Mana Khare is a creative full-stack developer in Bengaluru, India. She builds web apps, AI tools and fast, mobile-first websites, full-time or freelance.",
  intro:
    "I design, plan, build and ship, usually all on my own. Engineer by trade, product thinker by habit, happiest with my feet in the sand.",
  bio: [
    "I'm Mana, a creative developer who carries an idea the whole way: from the first question and the product thinking, through design and full-stack code, to the moment it goes live.",
    "I've spent three years building production software, most recently at Lucio AI. There I led the frontend of an AI-powered Microsoft Word add-in that cut 400-page legal reviews from 11 minutes to 12 seconds, built role-based access across the stack, and rebuilt the interface on a shared design system.",
    "Off the clock I'm usually near the sea, reading, or collecting small things for a scrapbook, which is more or less what this site is.",
  ],
  // Short lines for the hand-written notes in the scrapbook.
  notes: {
    currently: "currently: building my own products, one page at a time",
  },
  email: "manakhare5@gmail.com",
  resume: "/resume.pdf",
  socials: [
    { label: "GitHub", href: "https://github.com/manakhare" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/manakhare" },
  ],
  skills: {
    Frontend: ["React", "Next.js", "TypeScript", "Redux", "Tailwind", "MUI", "Three.js"],
    Backend: ["Node.js", "Express", "Hono", "PostgreSQL", "MongoDB", "Redis"],
    "AI & tooling": ["Claude Code", "Vercel AI SDK", "Mastra", "Agentic AI"],
    "Cloud & shipping": ["AWS", "Docker", "Cloudflare Workers", "GitHub Actions", "CI/CD"],
  },
};

// What Mana can be hired for, each with work that shows it (/hire, the one-page
// view, JSON-LD and llms.txt). `role` is the name people search for; the proof
// must be something this site can back up.
export interface Service {
  role: string;
  text: string;
  proof: { label: string; href: string; fact: string }[];
}

export const services: Service[] = [
  {
    role: "Full-stack web developer",
    text: "I build web apps end to end: the interface, the API, the database and the deployment.",
    proof: [
      { label: "Commitment Tracker", href: "/case-studies/commitment-tracker", fact: "a NestJS API, PostgreSQL, a job queue and live chat behind an animated garden" },
      { label: "Carwale", href: "/journey/carwale", fact: "an evaluation platform more than 60% of employees used" },
    ],
  },
  {
    role: "Frontend and creative developer",
    text: "React and Next.js interfaces, shared design systems, and 3D sites people play with.",
    proof: [
      { label: "Lucio AI", href: "/journey/lucio-ai", fact: "led the frontend of a Microsoft Word add-in for lawyers" },
      { label: "Comet, reimagined", href: "/case-studies/comet", fact: "a sneaker store with 3D shoes you can spin" },
    ],
  },
  {
    role: "AI consultant and developer",
    text: "I help you work out where AI earns its place, then design and build it so it's quick enough to use.",
    proof: [
      { label: "Lucio AI", href: "/journey/lucio-ai", fact: "a run of 20 AI tool calls went from 60 seconds to 10" },
      { label: "SmartCook", href: "/case-studies/smartcook", fact: "product, voice design and architecture for an AI kitchen assistant" },
    ],
  },
  {
    role: "Web performance optimizer",
    text: "I find what makes a site slow, fix it, and show you the before and after.",
    proof: [
      { label: "Lucio AI", href: "/journey/lucio-ai", fact: "page load times cut by 70%, the first bundle by 76%" },
      { label: "Accenture", href: "/journey/accenture", fact: "a team dashboard that loads 40% faster" },
    ],
  },
  {
    role: "Mobile developer",
    text: "Web apps made for phones first, and app design from research to finished screens.",
    proof: [
      { label: "SmartCook", href: "/case-studies/smartcook", fact: "a phone app for homeowners and cooks, designed and specced for React Native" },
      { label: "Cookie Heaven", href: "/case-studies/bakery", fact: "on a phone, hold a cookie until it snaps" },
    ],
  },
  {
    role: "Freelance developer",
    text: "One website, one feature or one slow page, taken from the first question to launch.",
    proof: [
      { label: "Whizz", href: "/case-studies/whizz", fact: "an automation builder, from the interface to the queue behind it" },
      { label: "Aera, the estate", href: "/case-studies/real-estate", fact: "a property site you tour by scrolling" },
    ],
  },
];

// Career history, earliest first (Journey spread, one-page view, llms-full.txt).
// detail is the one-line version. A job also has its own page, torn out of the
// scrapbook at /journey/<slug>.
export interface Job {
  slug: string;
  company: string;
  role: string;
  start: string;
  end: string;
  place: string;
  summary: string;
  did: { title: string; text: string }[];
  // Things that got quicker or smaller. `left` is what remained, out of 1.
  cuts?: { what: string; before?: string; after: string; left: number }[];
  tools: string[];
}
export interface HistoryItem {
  year: string;
  title: string;
  detail: string;
  job?: Job;
}

export const history: HistoryItem[] = [
  {
    year: "2019–23",
    title: "B.Tech, Computer Science",
    detail: "Lakshmi Narain College of Technology, Bhopal. Graduated with a CGPA of 8.91.",
  },
  {
    year: "2022–23",
    title: "Associate Software Developer Intern, Carwale",
    detail: "Designed and built a full-stack quarterly evaluation platform (ASP.NET Core, React, SQL) used by 60%+ of employees.",
    job: {
      slug: "carwale",
      company: "Carwale",
      role: "Associate Software Developer Intern",
      start: "Sep 2022",
      end: "Jan 2023",
      place: "Mumbai",
      summary: "An internship in my last year of college. I designed and built the platform Carwale used for its quarterly evaluations.",
      did: [
        { title: "Built the platform end to end", text: "Designed and developed a full-stack quarterly evaluation platform with ASP.NET Core, React and SQL. More than 60% of employees used it." },
        { title: "Made it hold up under load", text: "Built it for many people using it at once, with faster database queries and fault-tolerant APIs." },
        { title: "Caught mistakes early", text: "Engineered the workflows from start to finish, with real-time validation." },
        { title: "Left it easier to change", text: "Set up CI/CD and reduced technical debt by 25%." },
      ],
      tools: ["ASP.NET Core", "React", "SQL", "CI/CD"],
    },
  },
  {
    year: "2023–25",
    title: "Associate Software Engineer, Accenture",
    detail: "Built a full-stack team dashboard in React, Node and Express; cut load times by 40% and manual sorting by 30%.",
    job: {
      slug: "accenture",
      company: "Accenture",
      role: "Associate Software Engineer",
      start: "Jul 2023",
      end: "Apr 2025",
      place: "Pune",
      summary: "I built the dashboard a team works from, then made it quicker to open and quicker to find things in.",
      did: [
        { title: "Built the team dashboard", text: "Built a full-stack team dashboard with React, Node.js and Express, with a responsive interface and real-time data." },
        { title: "Made it open faster", text: "Cut load times by 40% with lazy loading and code splitting." },
        { title: "Took away the sorting", text: "Cut manual sorting by 30% with dynamic filters." },
        { title: "Fixed up file uploads", text: "Made uploading files sturdier." },
      ],
      cuts: [
        { what: "Load times", after: "40% shorter", left: 0.6 },
        { what: "Sorting by hand", after: "30% less", left: 0.7 },
      ],
      tools: ["React", "Node.js", "Express"],
    },
  },
  {
    year: "2025–26",
    title: "Frontend Software Engineer, Lucio AI",
    detail: "Led the frontend of an AI Word add-in for legal review (11 min → 12 s), built access control end to end, and cut AI workflow time by 80% and the first bundle by 76%.",
    job: {
      slug: "lucio-ai",
      company: "Lucio AI",
      role: "Frontend Software Engineer",
      start: "Apr 2025",
      end: "Jun 2026",
      place: "Bengaluru",
      summary: "Lucio builds AI for legal work. I led the frontend of its Microsoft Word add-in, where lawyers review long documents.",
      did: [
        { title: "Led the Word add-in", text: "Led frontend development of a Microsoft Word add-in with AI workflows for legal documents, taking 400-page reviews from 11 minutes to 12 seconds." },
        { title: "Built who-can-do-what", text: "Built role-based access control end to end, from the authorization flows and APIs to the interface." },
        { title: "Kept huge projects quick", text: "Made projects with 1,500+ files 50% more responsive and cut page load times by 70%, with virtualization, memoization and render profiling." },
        { title: "Sped up the AI", text: "Cut AI workflow time by 80% (60 s to 10 s for 20 tool calls) by running requests in parallel and improving how the Word API is used." },
        { title: "Lightened the first load", text: "Cut the initial bundle by 76% with route-level code splitting, lazy loading and lighter dependencies." },
        { title: "Rebuilt the interface", text: "Rebuilt the React interface from Figma designs into reusable components with MUI and Tailwind." },
        { title: "Shared the design system", text: "Worked on a shared design system: reusable components, design tokens and dark mode." },
      ],
      cuts: [
        { what: "Reviewing a 400-page document", before: "11 min", after: "12 s", left: 12 / 660 },
        { what: "An AI run with 20 tool calls", before: "60 s", after: "10 s", left: 10 / 60 },
        { what: "Page load times", after: "70% shorter", left: 0.3 },
        { what: "The first bundle", after: "76% smaller", left: 0.24 },
      ],
      tools: ["React", "MUI", "Tailwind", "Microsoft Word API", "Figma"],
    },
  },
  {
    year: "Now",
    title: "Creative developer",
    detail: "Designing, building and shipping my own projects, from 3D concept sites to Commitment Tracker.",
  },
];

export const jobs: Job[] = history.flatMap((h) => h.job ?? []);
export const getJob = (slug: string) => jobs.find((j) => j.slug === slug);

// "Quick answers": short, factual Q&A shown on the site and published as
// FAQPage structured data for answer engines.
export const faq: { q: string; a: string }[] = [
  { q: "Who is Mana Khare?", a: profile.summary },
  {
    q: "What does Mana build?",
    a: "Products end to end: web apps, AI tools and interactive 3D websites. At Lucio AI she led the frontend of an AI-powered Word add-in that cut 400-page legal reviews from 11 minutes to 12 seconds, and her own projects include Commitment Tracker, a full-stack habit garden, and the product and design work for SmartCook, an AI kitchen OS for Indian households.",
  },
  {
    q: "What is Mana's tech stack?",
    a: `Frontend: ${profile.skills.Frontend.join(", ")}. Backend: ${profile.skills.Backend.join(", ")}. AI: ${profile.skills["AI & tooling"].join(", ")}. Shipping: ${profile.skills["Cloud & shipping"].join(", ")}.`,
  },
  {
    q: "Is Mana available for hire?",
    a: "Yes. Mana is open to full-time roles and freelance projects as a web developer, full-stack developer, mobile developer, AI consultant or performance optimizer.",
  },
  {
    q: "Does Mana do AI consulting?",
    a: "Yes. She helps teams work out where AI earns its place, then designs and builds it. At Lucio AI she cut a run of 20 AI tool calls from 60 seconds to 10.",
  },
  {
    q: "Can Mana make a slow website faster?",
    a: "Yes. At Lucio AI she cut page load times by 70% and the first bundle by 76%. At Accenture she cut a dashboard's load times by 40%.",
  },
  {
    q: "Does Mana work on mobile?",
    a: "Yes. She builds web apps for phones first, and designs apps from research to finished screens. SmartCook, an AI kitchen app, is specced for React Native.",
  },
  { q: "Where is Mana based?", a: `${profile.location}.` },
  {
    q: "How can I contact Mana?",
    a: `Email ${profile.email}, or find her on LinkedIn at linkedin.com/in/manakhare. Her resume is at ${site.url}${profile.resume}.`,
  },
];
