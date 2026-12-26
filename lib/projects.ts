// Every project on the Work page and its case study. Facts come from each
// project's own README and code; nothing here is estimated.

export type ProjectCategory = "Product" | "Concept" | "Full-stack";

export interface Shot {
  src: string;
  width: number;
  height: number;
  alt: string;
}

// One level of the architecture drawing, top to bottom. `via` is what carries
// the work down to it from the level above.
export interface Layer {
  via?: string;
  label: string;
  parts: string[];
}

// Designed screens, each with a line on what it does. `steps` numbers them.
export interface Screens {
  heading: string;
  intro: string;
  steps?: boolean;
  items: { shot: Shot; title: string; text: string }[];
}

export interface Project {
  slug: string;
  title: string;
  category: ProjectCategory;
  tagline: string;
  summary: string;
  year: string;
  role: string[];
  stack: string[];
  stackLabel?: string; // "Built with" unless it was only designed
  links: { label: string; href: string }[];
  note?: string; // small print, e.g. an unofficial concept
  shots?: Shot[]; // first one is the cover picture
  video?: { src: string; poster: string; seconds: number; added: string }; // under /assets/work, 1280 x 606
  thumb?: string; // its film-strip picture, if a still reads at that size
  screens?: Screens[];
  features?: { group?: string; items: string[] }[];
  idea?: { heading: string; body: string }[]; // what makes a concept different
  layers?: Layer[];
  flow?: { title: string; steps: string[] };
  architecture?: string;
  decisions: { choice: string; why: string }[];
  highlights?: string[]; // the short version of a long case study
  caseStudy?: { sections: { heading: string; body: string[] }[] };
}

export const categories: { id: ProjectCategory; title: string; short: string; blurb: string; ink: string }[] = [
  { id: "Product", title: "Product & design", short: "Product & design", blurb: "Research, strategy and screens", ink: "#b0412a" },
  { id: "Concept", title: "Concept websites", short: "Concept website", blurb: "One unusual idea each", ink: "#2f6f8f" },
  { id: "Full-stack", title: "Full-stack websites", short: "Full-stack website", blurb: "Built end to end", ink: "#4d6b34" },
];
export const categoryOf = (p: Project) => categories.find((c) => c.id === p.category)!;

const shot = (file: string, alt: string): Shot => ({ src: `/assets/work/${file}.webp`, width: 1424, height: 890, alt });
const screen = (file: string, alt: string): Shot => ({ src: `/assets/work/smartcook/${file}.webp`, width: 780, height: 1688, alt });
const film = (file: string, seconds: number) => ({ src: `/assets/work/${file}.mp4`, poster: `/assets/work/${file}-poster.webp`, seconds, added: "2026-12-26" });
const github = (repo: string) => ({ label: "Code on GitHub", href: `https://github.com/manakhare/${repo}` });

export const projects: Project[] = [
  // ---- Product & design ----
  {
    slug: "smartcook",
    title: "SmartCook",
    category: "Product",
    tagline: "An AI kitchen OS for Indian households",
    summary:
      "SmartCook ends the daily “what do we cook?” chain in Indian homes, coordinating meals in any language between busy homeowners and the domestic cooks who feed them. It also keeps count of the ingredients, so nobody has to carry the shopping list in their head. The idea was my team's, for the Google AI & Cloud Startup Buildathon. The market research, the application and the design are mine. It hasn't been built.",
    year: "2026",
    role: ["Market research", "Buildathon application", "Product & hi-fi design"],
    stack: ["React Native", "Google Cloud Run", "Firestore", "Gemini (multimodal + Live)", "ONDC"],
    stackLabel: "Specced for",
    links: [],
    highlights: [
      "Two people share one kitchen, with opposite needs. The homeowner wants to plan in ten seconds; the cook wants a hands-free voice in their own language.",
      "Ten feature ideas were cut down to one hero: a voice-first Cook Mode.",
      "The kitchen keeps its own shopping list. When something runs out, or anyone marks it finished, it goes in the cart.",
    ],
    screens: [
      {
        heading: "The kitchen that keeps its own list",
        intro:
          "Cooking is only half the work. The other half is remembering: what's left, what's about to spoil, who was meant to buy the milk. That load usually sits in one person's head, so SmartCook takes it over.",
        steps: true,
        items: [
          { shot: screen("pantry", "SmartCook pantry setup: snap your shelves or say what you have, with detected oils, dals and masalas to confirm"), title: "Stock it once", text: "Snap the shelves or say what's there. SmartCook builds the pantry." },
          { shot: screen("recipe", "SmartCook recipe for palak paneer: spinach and paneer are in the pantry, fresh cream is marked missing"), title: "It keeps count", text: "The pantry runs down after each meal, and the cook or anyone at home can mark something finished." },
          { shot: screen("cart", "SmartCook shopping cart with fresh cream, ginger and rajma, and a note that the household is notified"), title: "The cart fills itself", text: "What's run out goes straight in. The household is told, and one tap places the order." },
          { shot: screen("use-it-up", "SmartCook spoilage alert: spinach, milk and coriander expire soon, with two dishes that use them"), title: "Less gets thrown away", text: "It warns you two to three days before food spoils, with a dish that uses it up." },
        ],
      },
      {
        heading: "The screens",
        intro: "One visual system, two very different days. The household plans by looking; the cook works by listening.",
        items: [
          { shot: screen("welcome", "SmartCook welcome screen: choose I run a household or I'm a cook"), title: "Two ways in", text: "You pick your role first, because everything after it is different." },
          { shot: screen("home", "SmartCook household home: three dinner ideas from the pantry, each showing what is missing"), title: "Tonight, decided", text: "Dinner ideas from what's already in the kitchen, soonest to spoil first." },
          { shot: screen("prep-ahead", "SmartCook prep ahead: soak rajma overnight, thaw onions and tomatoes, order two items"), title: "A head start", text: "What to soak, thaw or order tonight so tomorrow is quicker." },
          { shot: screen("cook-homes", "SmartCook cook dashboard: the households Sunita cooks for, with the day's meals"), title: "The cook's day", text: "Every home they cook for and today's meals, on one screen." },
          { shot: screen("cook-notes", "SmartCook household notes for the cook: each family member's preferences and allergies"), title: "Who eats what", text: "Allergies, tastes and where the masala dabba lives." },
          { shot: screen("cook-mode", "SmartCook Cook Mode: a spoken conversation in Hindi at step 3 of 7"), title: "Cook Mode", text: "Ask out loud, in your own language, and keep your hands in the food." },
        ],
      },
    ],
    layers: [
      { label: "App", parts: ["Homeowner's planner", "Cook's voice mode"] },
      { via: "requests and jobs", label: "Google Cloud backend", parts: ["Cloud Run", "Pub/Sub", "Cloud Scheduler"] },
      { via: "reads, writes, asks", label: "Data and intelligence", parts: ["Firestore", "Gemini on Vertex AI", "Recipe corpus (RAG)", "ONDC cart"] },
    ],
    architecture:
      "This is the architecture I specced. A React Native client talks to a serverless Google Cloud backend. Gemini, through Vertex AI, turns a fridge photo into recipes and powers the live voice in Cook Mode. Recipes are grounded in a curated corpus. Scheduled jobs run the pantry down and count towards expiry dates, and missing groceries go into a cart on ONDC's open commerce rails.",
    decisions: [
      {
        choice: "Lead with voice-first Cook Mode, not the fridge scan",
        why: "Every team would build the scan. Hands-free voice, in their own language, for cooks who can't use text-heavy apps is the edge the research backed.",
      },
      {
        choice: "Fill the cart automatically, but stop at checkout",
        why: "Remembering is the tiring part, so the app does it. Spending money still needs someone's yes.",
      },
      {
        choice: "Order on ONDC, not a Blinkit or Zepto API",
        why: "There is no public quick-commerce ordering API. ONDC keeps checkout in the app and is compliant.",
      },
      {
        choice: "Generated recipes, but grounded ones",
        why: "A fixed recipe API can't cover regional Indian cooking, and pure generation makes things up. Grounding gives both coverage and trust.",
      },
      {
        choice: "Decide what a demo must do for real, feature by feature",
        why: "One reliable flow beats ten fragile ones. The spec marks what should work live and what is fine to simulate.",
      },
    ],
    caseStudy: {
      sections: [
        {
          heading: "The problem",
          body: [
            "Every evening a busy urban household asks the same question: what do we cook tonight? The homeowner works out a meal from what's in the fridge, finds missing ingredients too late, and juggles family health goals in the middle of a working day.",
            "Someone also has to remember what's running low, and that job never ends. It's the part of cooking nobody sees.",
            "The cook is left guessing the menu, loses time when a staple runs out mid-prep, and can't use English-first recipe apps because of language and literacy barriers. Recipe apps assume one literate person cooking for themselves; quick-commerce apps solve buying, not deciding. Nothing bridges the person who plans and the person who cooks.",
          ],
        },
        {
          heading: "Research and the key insight",
          body: [
            "I checked the problem with a survey for two audiences: one for homeowners and one for cooks. The cooks' survey was run out loud, because the whole premise is that they struggle with text.",
            "The insight that shaped everything: the buyer and the person in the kitchen have opposite interface needs. The homeowner wants a visual planner they can act on in ten seconds between meetings; the cook wants a hands-free, voice-first assistant in their own language. That turned “another recipe app” into a coordination layer with two role-based experiences.",
          ],
        },
        {
          heading: "Strategy and what I cut",
          body: [
            "The original idea had ten features. On a days-long sprint, ten half-finished features lose to one that works, so the hardest product work was cutting. I ranked features on how novel and defensible they were, and how central they were to the core loop.",
            "The hero is voice-first Cook Mode, with meal plans sent to the cook as voice notes. The basics are fridge photo to recipe, and a virtual pantry that keeps count and fills the cart. Ordering with nobody checking is vision only. Leftover remixes, a full dietary engine and a multi-city rollout wait. A phased roadmap (pilot, growth, platform) meant “not now” never meant “never”.",
          ],
        },
        {
          heading: "Goals and metrics",
          body: [
            "The goal for the sprint: show the core loop end to end, where a household plans a meal from its pantry and a cook runs it hands-free by voice.",
            "In market I'd track weekly active households, meals run through Cook Mode, food-waste alerts acted on, free-to-premium conversion, and above all the grocery value influenced, because that is what SmartCook would earn from.",
          ],
        },
        {
          heading: "From idea to screens",
          body: [
            "I took it through a deliberate chain: a PRD with personas, goals, non-goals and acceptance criteria; a technical spec with the architecture, data model and security; and a full hi-fi design set for both roles in one visual system.",
          ],
        },
        {
          heading: "Where it stands",
          body: [
            "SmartCook is a researched, specced and designed product, not a built one. It has a prioritised MVP and roadmap, a PRD, a technical spec, hi-fi designs, and a business model priced for India.",
            "Cutting scope was the most valuable decision. Next I'd run the survey earlier and larger, test ONDC sooner, then pilot with 20 to 50 households in one city.",
          ],
        },
      ],
    },
  },

  // ---- Concept websites ----
  {
    slug: "comet",
    title: "Comet, reimagined",
    category: "Concept",
    tagline: "A sneaker store you can pick up and turn around",
    summary:
      "Comet makes some of the loudest sneakers in India, but online you see them as flat photos. This concept swaps the photos for 3D shoes you can spin, explore and add to a cart.",
    year: "2026",
    role: ["Design", "3D", "Frontend"],
    stack: ["React", "TypeScript", "Three.js", "React Three Fiber", "GLSL", "Zustand", "Framer Motion", "Vite"],
    links: [github("comet-concept")],
    video: film("comet", 47),
    note: "An unofficial concept, not affiliated with or endorsed by Comet. Comet's names, logos and designs belong to their owner. The 3D models were made with Higgsfield.",
    shots: [
      shot("comet-hero", "Comet concept home page: a green 3D sneaker floating among sour candies beside the words Sour Bomb"),
      shot("comet-product", "Comet concept product page: a 3D Sohra sneaker beside its price, colours and sizes"),
      shot("comet-showroom", "Comet concept showroom: six 3D sneakers on lit shelves"),
    ],
    idea: [
      { heading: "A hero built around one shoe", body: "The Sourbomb floats among sour candies. It leans toward your cursor, the background glow follows you, and you can drag it round to any angle." },
      { heading: "A showroom, not a product grid", body: "Six pairs sit on a lit rack. Move the cursor to look around, hover to lift a pair, click to open it." },
      { heading: "Every pair gets its own light", body: "Each product page sits on a moving gradient picked from that shoe's own colours. The cart works and remembers your picks; checkout is off on purpose." },
    ],
    decisions: [
      { choice: "Shrink the shoe before adding effects", why: "The hero model arrived at 18 MB and is now 1.5 MB, with even lighter copies on the rack. The detailed ones load only on a product page." },
      { choice: "Words first, 3D second", why: "The headline and buttons are plain HTML, so they appear before any 3D code has loaded." },
      { choice: "Draw only what's on screen", why: "Each 3D scene stops when it scrolls away, and the resolution drops on slower devices to keep things smooth." },
    ],
  },
  {
    slug: "bakery",
    title: "Cookie Heaven",
    category: "Concept",
    tagline: "A bakery site where you break the cookies",
    summary:
      "A concept site for an artisanal cookie bakery, where the menu behaves like food. Scroll and a cookie pulls apart; hold a cookie on the menu and it snaps.",
    year: "2026",
    role: ["Design", "Frontend"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP", "Lenis", "Zustand"],
    links: [github("bakery-concept")],
    video: film("bakery", 49),
    note: "A concept: the bakery, its reviews and its checkout are made up, and no payment is taken.",
    shots: [
      shot("bakery-hero", "Cookie Heaven concept home page: a warm cookie tub beside the words Dip into the gooey centre"),
      shot("bakery-menu", "Cookie Heaven concept menu, headed Hover to break. Hold to ooze, above four cookies"),
    ],
    idea: [
      { heading: "Scroll plays the footage", body: "A warm cookie tub, a cookie pulling apart and a coffee being stirred each move with your scroll, forwards and backwards, while the page colour deepens behind them." },
      { heading: "Break before you buy", body: "Cookies on the menu tilt with the cursor and break open. On a phone, you hold one until it snaps." },
      { heading: "Tilt to stir", body: "On a tablet, tilting the screen makes the chocolate drip and the coffee swirl. Dragging sideways works too." },
    ],
    decisions: [
      { choice: "Made to be re-skinned", why: "The name, colours, hours, menu and copy live in one brand file and one content folder, so the same site can become a real bakery's." },
      { choice: "A calmer version on phones", why: "Phones get still scenes instead of long scroll animations, so pages stay short and light." },
      { choice: "One moving thing at a time", why: "Each scene keeps its headline still. Only the footage and one short caption change, so it's always clear where to look." },
    ],
  },
  {
    slug: "real-estate",
    title: "Aera, the estate",
    category: "Concept",
    tagline: "Tour a house by scrolling",
    summary:
      "A concept site for a private estate. Scrolling turns the grounds around you, and doors lead from the garden into each room, so buyers get a feel for the place before they visit.",
    year: "2026",
    role: ["Design", "Frontend"],
    stack: ["JavaScript", "Canvas", "GSAP", "HTML & CSS"],
    links: [],
    video: film("estate", 42),
    note: "A concept: the estate isn't real and its imagery is AI-generated.",
    shots: [
      shot("estate-grounds", "Aera concept: the estate from above at sunset, with labels on the pool, main entrance and gym"),
      shot("estate-foyer", "Aera concept: the double-height foyer, with a door through to the living pavilion"),
    ],
    idea: [
      { heading: "Scroll to walk around", body: "The page doesn't move. Your scroll turns the estate instead, and a dial shows how far round you are." },
      { heading: "Doors, not a menu", body: "Labels sit on the real doorways. Pick one and you go in: foyer, living room, kitchen, bedroom, pool, gym and garden." },
      { heading: "Then the facts", body: "The tour ends at a full brochure, with the details, a gallery, the location and a form to arrange a viewing." },
    ],
    decisions: [
      { choice: "Frames on a canvas, not a 3D model", why: "Each room is a sequence of pictures drawn as you scroll, so it looks like a film but answers to your hand." },
      { choice: "Load every room up front", why: "All scenes load behind the opening screen, so nothing stutters halfway through the tour." },
      { choice: "No framework", why: "It's one immersive page, so plain JavaScript and GSAP were enough." },
    ],
  },

  // ---- Full-stack websites ----
  {
    slug: "commitment-tracker",
    title: "Commitment Tracker",
    category: "Full-stack",
    tagline: "Keep a small promise and watch your garden light up",
    summary:
      "A cottagecore tracker for daily promises. Each kept day adds to a streak and grows a plant in your garden, missed days show, and planned rest doesn't count against you.",
    year: "2026",
    role: ["Product", "Design", "Full-stack"],
    stack: ["Next.js 15", "React 19", "TypeScript", "NestJS", "PostgreSQL", "Drizzle", "Redis", "BullMQ", "Socket.IO", "Better Auth", "PixiJS", "GSAP", "Docker", "GitHub Actions"],
    links: [],
    video: film("commitment-tracker", 67),
    thumb: "/assets/work/commitment-tracker-thumb.webp",
    features: [
      {
        group: "Promises",
        items: [
          "Daily commitments with streaks, longest streak and consistency",
          "Honor mode (one tap) or proof mode (a short note)",
          "Planned breaks that pause a streak without breaking it",
          "Days that follow your own timezone",
          "One evening reminder email if something is still open",
        ],
      },
      {
        group: "People",
        items: ["Leaderboards and public profiles", "Live direct messages and groups, with unread counts", "Invites, blocking and reporting"],
      },
      {
        group: "Behind the scenes",
        items: ["Email and Google sign-in, with a waitlist", "An admin area with moderation and an audit log", "Download your data or delete your account", "A demo garden that needs no account"],
      },
      {
        group: "Atmosphere",
        items: ["A sky that follows your clock, with fireflies and petals", "Three effects levels, chosen for your device", "Optional rain, page and chime sounds"],
      },
    ],
    layers: [
      { label: "Browser", parts: ["Next.js pages", "PixiJS garden", "Socket.IO client"] },
      { via: "HTTPS and WebSocket, through Caddy", label: "Three services", parts: ["Web: Next.js", "API: NestJS + Socket.IO", "Worker: BullMQ jobs"] },
      { via: "one transaction, then an outbox event", label: "Data", parts: ["PostgreSQL", "Redis"] },
    ],
    flow: {
      title: "What happens when you keep a day",
      steps: [
        "The lantern lights straight away, before the server answers.",
        "The API works out which day it is from your timezone, then checks ownership, breaks and the note.",
        "The day and an event are saved in one transaction, so neither can exist without the other.",
        "A worker picks up the event and recalculates the streak and the leaderboard.",
        "It asks the web app to refresh the public pages that changed.",
      ],
    },
    decisions: [
      { choice: "One package for the streak rules", why: "The API and the worker share the same scoring code, so a streak is counted the same way everywhere." },
      { choice: "Scores can always be rebuilt", why: "Daily entries and breaks are the source of truth. A sample of scores is rechecked against them every night, and all of them every week." },
      { choice: "Save a message before sending it", why: "A dropped connection can delay a chat message, but can't lose it." },
    ],
  },
  {
    slug: "whizz",
    title: "Whizz",
    category: "Full-stack",
    tagline: "A Zapier-style automation builder",
    summary: "A workflow automation platform inspired by Zapier. Pick a trigger, chain the actions that should follow, and Whizz runs them in order each time the trigger's webhook is hit.",
    year: "2024–25",
    role: ["Full-stack"],
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Express", "Kafka", "PostgreSQL", "Prisma", "Zod", "Turborepo"],
    links: [github("whizz")],
    video: film("whizz", 55),
    features: [
      {
        items: [
          "Sign up and sign in with JWT",
          "Create, edit and delete workflows, called whizzes",
          "One trigger, then as many actions as you need",
          "Type values in, or fill them from the webhook's data",
          "A dashboard with every whizz in a table",
          "Email actions, and a simulated UPI payment action",
        ],
      },
    ],
    layers: [
      { label: "Browser", parts: ["Next.js builder and dashboard"] },
      { via: "REST with JWT, or a webhook", label: "Entry points", parts: ["API server", "Webhook receiver"] },
      { via: "a run and its outbox row, in one transaction", label: "Database", parts: ["PostgreSQL with Prisma"] },
      { via: "the sweeper moves outbox rows into the queue", label: "Queue and workers", parts: ["Sweeper", "Kafka", "Action workers"] },
    ],
    flow: {
      title: "What happens when a trigger fires",
      steps: [
        "The webhook receiver saves the run and an outbox row together, then replies.",
        "The sweeper reads the outbox and puts each run on a Kafka topic.",
        "A worker takes the run and carries out its first action.",
        "If there are more actions, the worker puts the run back on the queue for the next step.",
      ],
    },
    decisions: [
      { choice: "An outbox between the database and Kafka", why: "The webhook saves to one place and replies. It never waits for the queue, and the run is on record before anything else happens." },
      { choice: "One action per message", why: "After each step the run goes back on the queue, so a long workflow doesn't tie up a worker from start to finish." },
      { choice: "A monorepo of small services", why: "The app, API, webhook receiver, sweeper and workers run apart, but share types and one database package." },
    ],
  },
  {
    slug: "let-us-chat",
    title: "Let Us Chat",
    category: "Full-stack",
    tagline: "Make a room, share the link, start talking",
    summary: "A real-time chat app. Sign in with Google, create a room, and share its link and passcode. Friends join with just a name.",
    year: "2024",
    role: ["Full-stack"],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "Express", "Socket.IO", "Kafka", "Redis", "PostgreSQL", "Prisma", "Docker"],
    links: [github("let-us-chat")],
    video: film("let-us-chat", 65),
    thumb: "/assets/work/let-us-chat-thumb.webp",
    features: [
      {
        items: [
          "Sign in with Google",
          "Create, rename and delete chat rooms",
          "Invite people with a link and a passcode, no account needed",
          "Messages in real time",
          "Pick up a conversation where you left it",
          "A dashboard of the rooms you've made",
        ],
      },
    ],
    layers: [
      { label: "Browser", parts: ["Next.js app", "NextAuth (Google)", "Socket.IO client"] },
      { via: "REST with JWT, and a WebSocket", label: "Express server", parts: ["REST API", "Socket.IO rooms", "Kafka consumer"] },
      { via: "broadcast now, save in the background", label: "Data and messaging", parts: ["PostgreSQL", "Redis adapter", "Kafka topic"] },
    ],
    flow: {
      title: "What happens when you send a message",
      steps: [
        "It shows on your own screen at once.",
        "The server passes it to everyone else in the room over Socket.IO.",
        "At the same time, it hands the message to Kafka.",
        "A background consumer reads it from Kafka and saves it to PostgreSQL.",
      ],
    },
    decisions: [
      { choice: "Showing and saving are separate jobs", why: "Nobody waits for the database, so the chat keeps feeling quick when it gets busy." },
      { choice: "Redis between servers", why: "If the backend runs on several machines, Redis passes messages between them, so everyone in a room still hears everything." },
      { choice: "Guests don't need an account", why: "Only the person who makes a room signs in. Everyone else needs the link, the passcode and a name." },
    ],
  },
  {
    slug: "medium-clone",
    title: "Medium clone",
    category: "Full-stack",
    tagline: "A blogging platform on serverless workers",
    summary: "A Medium-style blogging platform. Write, edit and publish posts, under your name or anonymously, on a backend that runs on Cloudflare Workers.",
    year: "2024",
    role: ["Full-stack"],
    stack: ["React", "TypeScript", "Vite", "Recoil", "Hono", "Cloudflare Workers", "PostgreSQL", "Prisma", "Zod", "Vitest"],
    links: [{ label: "Visit the site", href: "https://medium-nine-flame.vercel.app/" }, github("medium")],
    video: film("medium", 42),
    features: [
      {
        items: ["Sign up and sign in with JWT", "Write, edit and delete posts", "Publish anonymously", "Read everyone's posts, or just your own", "Edit your profile"],
      },
    ],
    layers: [
      { label: "Browser", parts: ["React + Vite app"] },
      { via: "REST with JWT", label: "Cloudflare Workers", parts: ["Hono API"] },
      { via: "pooled connections", label: "Database", parts: ["Prisma Accelerate", "PostgreSQL"] },
    ],
    decisions: [
      { choice: "Serverless instead of an always-on server", why: "Cloudflare Workers scale with the traffic, and there's no machine to keep running." },
      { choice: "A connection pool in the middle", why: "Workers start and stop constantly. Prisma Accelerate keeps them from using up the database's connections." },
      { choice: "One set of validation rules", why: "The Zod schemas live in a shared package, so the form and the API agree on what a valid post is." },
      { choice: "Tests on every push", why: "Vitest covers the sign-in form, protected routes and post cards, and runs in GitHub Actions." },
    ],
  },
];

export const projectsIn = (id: ProjectCategory) => projects.filter((p) => p.category === id);
export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
