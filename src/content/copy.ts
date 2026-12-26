/**
 * Single source of truth for all user-facing copy across gavinkline.com.
 *
 * Edit copy here — routes, components, metadata, and agent-discovery files
 * all read from this module.
 */

export const SITE_META = {
  author: "Gavin Kline",
  copyrightStartYear: 2001,
  defaultDescription:
    "Head of Engineering at GovDash. Leading product, platform, and infrastructure teams while still shipping agent systems, distributed backends, and web software.",
  email: "hello@gavinkline.com",
  githubUsername: "gwkline",
  links: {
    email: "mailto:hello@gavinkline.com",
    github: "https://github.com/gwkline",
    linkedin: "https://linkedin.com/in/gavinkline",
    resume: "/resume.pdf",
    x: "https://x.com/washedkline",
  },
  llms: {
    aboutLine:
      "background, engineering leadership philosophy, and technical toolkit.",
    depthsLine:
      "endless pixel-art roguelike with procedural floors, relic builds, and a public arcade leaderboard.",
    hard75Line: "75-day discipline and NYC Marathon training log.",
    intro:
      "Personal site of Gavin Kline, Head of Engineering at GovDash. Shipped systems, leadership and architecture case studies, field notes, a 75 Hard marathon log, and interactive engineering experiments.",
    playgroundLine:
      "WebGL shaders, upstream TypeScript and ts-pattern 5.9.1 work, an endless roguelike, and a 75 Hard marathon log.",
    rssLine: "full-text feed of new field notes.",
    wallpaperLine: "real-time WebGL shader and wallpaper studio.",
  },
  origin: "https://gavinkline.com",
  rss: {
    description:
      "Field notes on engineering leadership, AI agent architecture, and high-leverage software.",
    title: "Gavin Kline — Writing",
  },
  siteTitle: "Gavin Kline",
} as const;

export const NAV_COPY = {
  aboutSubitems: [
    {
      description: "Syracuse D1 lacrosse, 3-year CS, GovDash.",
      hash: "background" as const,
      title: "Background",
    },
    {
      description: "Org strategy, customer calls, production code.",
      hash: "working-style" as const,
      title: "How I work",
    },
    {
      description: "TypeScript, Go, Postgres, WebGL.",
      hash: "toolkit" as const,
      title: "What I build with",
    },
  ],
  contactLabel: "Contact",
  items: {
    about: { allLabel: "View about", title: "About" },
    playground: { allLabel: "View all experiments", title: "Playground" },
    posts: { allLabel: "View all posts", title: "Posts" },
    work: { allLabel: "View all work", title: "Work" },
  },
  menuTitle: "Menu",
  openMenuLabel: "Open menu",
  themeLabels: {
    dark: "Dark mode",
    light: "Light mode",
    toggle: "Toggle theme",
  },
} as const;

export const HOME_COPY = {
  closing: {
    guestbookHeading: "Guestbook",
    guestbookPrompt: "Leave a note—sign in to add your name to the book.",
    guestbookSignIn: "Sign in",
    writingHeading: "Writing",
  },
  experiments: {
    action: "Playground",
    title: "Experiments",
  },
  hero: {
    description:
      "Head of Engineering at GovDash—leading product, platform, and infrastructure while still writing the hardest code in the repo.",
    primaryAction: "Selected work",
    secondaryAction: "About",
    title: "Gavin Kline",
  },
  meta: {
    description:
      "Head of Engineering at GovDash. Scaling engineering orgs and shipping agent platforms, high-throughput backends, and interactive software.",
    ogDescription:
      "Head of Engineering at GovDash. Selected systems, leadership case studies, and interactive engineering experiments.",
    ogTitle: "Gavin Kline",
    title: "Gavin Kline",
  },
  work: {
    action: "All work",
    chapters: {
      "gorjian-platform": {
        outcome:
          "Built the engineering org and automated outreach stack: 85% less compute, 30%+ reply rates.",
      },
      "govdash-capture-cloud": {
        outcome:
          "Leading engineering through an agentic pivot—and building the core systems underneath.",
      },
      "whop-backend": {
        outcome:
          "Scaled Rails and Postgres past 1M monthly users, cutting core query latency 70%.",
      },
    } as Record<string, { outcome: string }>,
    title: "Selected work",
  },
} as const;

export const ABOUT_COPY = {
  actions: {
    email: "Email me",
    resume: "Download resume",
  },
  lead: "Three years at Syracuse earning a CS degree while playing Division I lacrosse for one of the winningest programs in NCAA history.",
  meta: {
    description:
      "From Syracuse Division I lacrosse and a three-year CS degree to Head of Engineering at GovDash. How Gavin Kline builds teams and ships hard systems.",
    title: "About — Gavin Kline",
  },
  sections: {
    toolkit: {
      body: "In production it’s TypeScript, Go, React, Temporal, and PostgreSQL—plus Ruby on Rails and Python where the problem calls for them. Off the clock I push browsers, compilers, and home infrastructure until something breaks: the pocket in this stick is a procedural mesh of points stitched together with math.",
      heading: "What I build with",
      linkLabel: "Playground",
    },
    workingStyle: {
      body: "I run engineering from the front. I sit on customer calls with sales and CS to sharpen the roadmap, grow tech leads and raise the hiring bar across the org, and still review the gnarliest pull requests and write the foundational primitives myself. Strategy only counts when it ships.",
      heading: "How I work",
      linkLabel: "Selected work",
    },
  },
  stickStudy: {
    dragHint: "Drag to tilt",
    edgesLabel: "edges",
    meshLabel: "Pocket mesh",
    verticesLabel: "vertices",
    wireframeLabel: "Wireframe",
  },
  sublead:
    "Today I’m Head of Engineering at GovDash, leading Product, Platform, and Infrastructure through an agentic shift. I believe the best engineering leaders stay dangerous in the codebase—setting org direction, growing tech leads, and shipping production systems alongside the team.",
  title: "Gavin Kline.",
} as const;

export const WORK_COPY = {
  detail: {
    backLabel: "Work",
    builtWith: "Built with",
    liveAriaLabel: "View live project",
    liveLabel: "View live",
    nextProject: "Next project",
    sourceAriaLabel: "View source on GitHub",
    sourceLabel: "Source",
  },
  groups: [
    { label: "Professional", type: "work" as const },
    { label: "Personal", type: "personal" as const },
    { label: "Open source", type: "oss" as const },
  ],
  meta: {
    description:
      "Engineering leadership, AI agent platforms, high-throughput backends, and open-source tools built and led by Gavin Kline.",
    title: "Work — Gavin Kline",
  },
  title: "Work",
} as const;

export interface ProjectCopy {
  highlighted?: boolean;
  links?: {
    github?: string;
    live?: string;
  };
  metrics: readonly { label: string; value: string }[];
  /** Headline outcome shown on the Work index and at the top of the case study. */
  outcome: string;
  period: string;
  role: string;
  sections: readonly {
    body: string;
    /** Rendered as `## {topic}: {point}` when `point` is present, else `## {topic}`. */
    point?: string;
    topic: string;
  }[];
  slug: string;
  summary: string;
  tech: readonly string[];
  title: string;
  type: "oss" | "personal" | "work";
}

export const PROJECTS_COPY: readonly ProjectCopy[] = [
  {
    highlighted: true,
    metrics: [
      { label: "CI/CD pipeline time (~25m to ~7m)", value: "70% faster" },
      { label: "P90 API latency (down from >400ms)", value: "< 120ms" },
      { label: "government data ingestion latency", value: "< 5 min" },
    ],
    outcome:
      "Leading engineering through an agentic pivot—and building the systems underneath",
    period: "May 2024 – Present",
    role: "Head of Engineering @ GovDash",
    sections: [
      {
        body: "As Head of Engineering, I lead Product, Platform, and Infrastructure through GovDash’s shift into an agent-native platform. That means setting technical direction, scaling org-wide shipping velocity, and keeping a clear pulse on team health as the company grows.\n\nI built out our competency framework, raised the hiring bar, and coached senior engineers into tech leads who own major product surfaces end to end. On the business side, I partner directly with Sales, Customer Success, and flagship customers so roadmap bets and major launches land with real commercial impact.",
        point: "scaling the org and the bar through an agentic pivot",
        topic: "Leadership",
      },
      {
        body: "GovDash’s product is now built around agents, and I architected the harness underneath them: the runtime that orchestrates models and tools, the durable Temporal workflows carrying multi-step runs from start to finish, and the persistent sandboxes agents execute inside.\n\nAgent runs are long-lived and any downstream call can fail. Temporal records every step in an immutable event history, so a fault retries cleanly on its own and completed work is never repeated.",
        point: "durable execution for every agent run",
        topic: "Harness",
      },
      {
        body: "I designed and shipped GovDash’s public API and a public MCP server with OAuth on top of it, opening the platform so customers’ own agents and internal workflows can operate GovDash programmatically. Alongside it, I built the credit-based billing ledger backing usage-based pricing.",
        point: "the platform without the UI",
        topic: "Public API",
      },
      {
        body: "I unified our codebase into a single monorepo and migrated linting from ESLint and Biome to oxlint, cutting end-to-end CI/CD time by 70%—from roughly 25 minutes down to 7—while expanding unit, integration, and LLM prompt test coverage across critical flows.\n\nThe delivery loop also watches itself: automated workflows catch flaky tests and production alerts and triage them before an engineer has to drop context.",
        point: "one monorepo, 70% faster CI/CD",
        topic: "Delivery",
      },
      {
        body: "I led a full-stack overhaul across frontend and backend hot paths that dropped P90 response times from over 400ms to under 120ms—making the proposal editor open faster, rebuilding the core data table, and propagating request cancellation all the way down the stack so abandoned work stops immediately.\n\nWhen the bottleneck lived upstream, I fixed it there. My type-checking speedup for ts-pattern shipped in v5.9.1, and I have an open pull request against the TypeScript compiler itself.",
        point: "measure it, then delete the bottleneck",
        topic: "Performance",
      },
      {
        body: "Before stepping into the broader platform and org remit, I owned product and technical strategy for Discover—GovDash’s government opportunity intelligence product—and engineered an ingestion pipeline with sub-5-minute latency from federal data sources straight to the customers each solicitation fits.",
        point: "federal source to customer in under 5 minutes",
        topic: "Discover",
      },
      {
        body: "I built the evaluation harness, relevance metrics, and ranking models together so search and recommendations gave customers a measurable edge, lifting recommendation nDCG by roughly 40%.",
        point: "putting the right opportunities first",
        topic: "Ranking",
      },
      {
        body: "I started at GovDash as Lead Software Engineer and product owner for Capture Cloud, taking an underused feature set and turning it into the company’s largest product line and #1 driver of customer engagement and revenue.",
        point: "from side feature to #1 revenue driver",
        topic: "Capture",
      },
    ],
    slug: "govdash-capture-cloud",
    summary:
      "Head of Engineering leading Product, Platform, and Infrastructure through GovDash’s agentic pivot—growing tech leads and org velocity while still writing core systems across the agent harness, Temporal, Public API & MCP, CI/CD, and performance.",
    tech: ["TypeScript", "Effect", "Temporal", "PostgreSQL", "React"],
    title: "GovDash Engineering",
    type: "work",
  },
  {
    highlighted: true,
    metrics: [
      { label: "lower latency on 10 core transactions", value: "70%" },
      { label: "monthly active users supported", value: "1M+" },
      { label: "average public REST API response", value: "< 30ms" },
      { label: "average internal GraphQL req/min", value: "7k" },
      { label: "paying customers with managed access", value: "300k+" },
    ],
    outcome:
      "Ten core transactions cut 70% in latency, unlocking a 7.5s sitewide timeout",
    period: "2022 – 2023",
    role: "Backend Software Engineer @ Whop",
    sections: [
      {
        body: "I took ownership of critical PostgreSQL maintenance and query tuning across Whop’s hottest paths. Cutting average response times by 70% across 10 core transactions gave the team the headroom to drop the sitewide timeout ceiling from 30 seconds down to 7.5.",
        point: "slashing the timeout ceiling from 30s to 7.5s",
        topic: "Database",
      },
      {
        body: "I built and scaled the Ruby on Rails services, Sidekiq workers, and internal GraphQL APIs powering both Whop’s consumer marketplace and merchant dashboard—averaging 7k requests per minute as the platform grew past 1M monthly active users.\n\nI also built and maintained the Discord, Telegram, and TradingView integrations, moving millions of dollars in marketplace transactions and managing access for over 300k paying customers.",
        point: "one engine powering 1M+ monthly users",
        topic: "Backend",
      },
      {
        body: "I owned the design, implementation, and latency budget of Whop’s public REST API, holding average response times under 30ms at 1k requests per minute with peaks up to 5k.",
        point: "sub-30ms under 5k req/min peaks",
        topic: "Public API",
      },
    ],
    slug: "whop-backend",
    summary:
      "Scaled Ruby on Rails, PostgreSQL, and GraphQL infrastructure past 1M+ MAU at 7k req/min—cutting core query latency 70%, owning the sub-30ms public REST API, and running access integrations for 300k+ paying customers.",
    tech: ["Ruby on Rails", "PostgreSQL", "GraphQL", "Redis", "Sidekiq"],
    title: "Whop Marketplace",
    type: "work",
  },
  {
    highlighted: true,
    metrics: [
      { label: "less compute for automated outreach", value: "~85%" },
      { label: "average broker response rate", value: "30%+" },
      { label: "fewer email bounce-backs", value: "20%" },
    ],
    outcome:
      "Built the engineering org and automated outreach stack: 85% less compute, 30%+ replies",
    period: "2023 – 2024",
    role: "VP of Software Engineering @ Gorjian Acquisitions",
    sections: [
      {
        body: "I replaced a fragile, high-volume manual outreach workflow with automated sending infrastructure built for observability and reliability. Compute utilization dropped roughly 85% while holding an average broker response rate above 30%.",
        point: "higher throughput on 85% less compute",
        topic: "Outreach",
      },
      {
        body: "I led a team of engineers building a distributed data collection and enrichment pipeline. Associates went from waiting days for stale spreadsheets to pulling clean, current leads in minutes—cutting email bounce-backs by 20%.",
        point: "fresh, enriched leads in minutes instead of days",
        topic: "Data",
      },
      {
        body: "I engineered custom AI services backed by fine-tuned machine learning models to draft broker responses and follow-ups, keeping outreach fast and timely without sounding canned.",
        point: "fine-tuned models for broker follow-ups",
        topic: "Replies",
      },
      {
        body: "I initiated and led the entire Gorjian Software Platform end to end: Go backend services behind a unified GraphQL API, paired with a TypeScript and React internal dashboard used daily by the acquisitions team.",
        point: "Go, GraphQL, and React built from zero",
        topic: "Platform",
      },
    ],
    slug: "gorjian-platform",
    summary:
      "Led engineering end to end at Gorjian Acquisitions—building a Go, GraphQL, and React internal platform unifying automated outreach (~85% less compute, 30%+ replies), distributed lead enrichment, and fine-tuned AI follow-ups.",
    tech: ["Go", "TypeScript", "GraphQL", "PostgreSQL", "React"],
    title: "Gorjian Software Platform",
    type: "work",
  },
  {
    highlighted: false,
    metrics: [],
    outcome:
      "Drone footage mapped onto a 2D plane for defense mission reconnaissance",
    period: "2021 – 2022",
    role: "Software Engineering Intern @ CACI Inc",
    sections: [
      {
        body: "I developed mission reconnaissance software in Python with OpenCV and NumPy to programmatically project ingested aerial drone footage onto a calibrated 2D plane.",
        point: "aerial drone video projected onto a 2D plane",
        topic: "Mapping",
      },
      {
        body: "I built flight-telemetry tooling that surfaced live drone statistics and used linear regression to forecast remaining flight time and range.",
        point: "predicting remaining flight time and distance",
        topic: "Telemetry",
      },
      {
        body: "Holding a DoD Secret security clearance, I collaborated directly with Microsoft engineers to run load and performance testing on the program’s hardware and software.",
        point: "load and performance validation with Microsoft",
        topic: "Testing",
      },
    ],
    slug: "pm-ivas",
    summary:
      "Computer vision and flight-telemetry software for defense mission reconnaissance—projecting drone footage onto 2D planes with OpenCV and NumPy, forecasting range with linear regression, and load testing alongside Microsoft.",
    tech: ["Python", "OpenCV", "NumPy"],
    title: "PM IVAS Mission Software",
    type: "work",
  },
  {
    highlighted: true,
    links: {
      live: "https://plantry.io",
    },
    metrics: [],
    outcome: "A week of meals diffed against your pantry into one grocery list",
    period: "2025 – Present",
    role: "Creator & Developer",
    sections: [
      {
        body: "Plantry eliminates the nightly dinner scramble and cuts food waste at the source. Plan the week’s meals, track what is already in your pantry, and let the app diff the two into a single clean grocery list.",
        point: "diff the week’s menu against what you own",
        topic: "Planning",
      },
      {
        body: "An ingestion pipeline pulls structured recipes from web URLs and uploaded documents alike, so a blog link and a scanned family PDF live side by side in the same weekly plan.",
        point: "paste a link or drop a PDF",
        topic: "Recipes",
      },
      {
        body: "Actively shipping, with one goal: compress an hour of Sunday meal planning and grocery list building down to two minutes.",
        point: "in active development",
        topic: "Status",
      },
    ],
    slug: "plantry",
    summary:
      "Meal planning, pantry inventory, and automated grocery lists generated from the diff between what you plan to cook and what is already in the kitchen.",
    tech: ["TypeScript", "React", "Node.js", "PostgreSQL"],
    title: "Plantry",
    type: "personal",
  },
  {
    highlighted: false,
    links: {
      github: "https://github.com/gwkline/homelab",
    },
    metrics: [],
    outcome:
      "A self-deploying k3s cluster on reclaimed servers, converged from one GitOps repo",
    period: "2026 – Present",
    role: "Creator & Developer",
    sections: [
      {
        body: "CI only builds an image when its inputs change, pushes to GHCR by digest, and signs it with cosign before tagging the commit. Every minute, an in-cluster deployer checks for the newest main commit with green CI and end-to-end runs, pins each target to that build, dry-runs workloads through admission, and applies them server-side.\n\nEvery third-party image and Dockerfile base is pinned by digest and verified in CI. Rollbacks are a single git revert, while RBAC, Services, and the deployer itself stay human-applied.",
        point: "green commits on main ship themselves as signed digests",
        topic: "Deploy",
      },
      {
        body: "Every workload namespace enforces restricted Pod Security and default-deny ingress, and sandboxed namespaces are locked to public-internet-only egress—no Kubernetes API, LAN, or tailnet access. Sigstore’s policy-controller blocks any homelab image whose digest wasn’t signed by main CI.\n\nLong-lived credentials stay in 1Password and sync in through External Secrets, default ServiceAccounts mount no API tokens, and nothing exposes a public port: Console and apps sit behind Tailscale HA Ingress on ClusterIP services.",
        point: "restricted pods, default-deny networks, and signed admission",
        topic: "Security",
      },
      {
        body: "The cluster hosts persistent coding and messaging agents—t3code sessions with auto-cloned repos, an isolated work namespace, and hermes with read-only cluster access—alongside a CloudNativePG Postgres cluster backing a hybrid BM25 and vector knowledge base.\n\nA read-only Console over Tailscale surfaces node health, workloads, and 30 days of logs and metrics from Loki and VictoriaMetrics. If a box dies, bootstrap/bootstrap.sh brings a fresh Ubuntu node back into k3s and Tailscale, and the repo converges the rest.",
        point: "persistent agents, hybrid search, and a read-only console",
        topic: "Platform",
      },
    ],
    slug: "homelab",
    summary:
      "A k3s cluster on reclaimed servers built assuming any machine can die at any second. State lives on PersistentVolumes and in 1Password, dead nodes rebuild from bootstrap.sh, and green commits on main ship themselves as cosign-signed images.",
    tech: [
      "Kubernetes (k3s)",
      "TypeScript",
      "Kustomize",
      "PostgreSQL",
      "Tailscale",
      "Cosign",
    ],
    title: "Homelab",
    type: "personal",
  },
  {
    highlighted: false,
    links: {
      github: "https://github.com/gwkline/full-stack-skeleton",
    },
    metrics: [],
    outcome: "A typed, dockerized starting point from Next.js to Go",
    period: "2023 – 2024",
    role: "Creator & Developer",
    sections: [
      {
        body: "I built this template so a new web app can start shipping real features on day one instead of burning a week wiring auth, containers, and schemas. Opinionated defaults out of the box without boxing you in.",
        point: "skip day-one infrastructure plumbing",
        topic: "What",
      },
      {
        body: "A Next.js and TypeScript frontend speaks to a Go backend over GraphQL, backed by PostgreSQL for storage and Redis for caching—all containerized in Docker so local dev and production share the same footprint.",
        point: "end-to-end typed from browser to database",
        topic: "Stack",
      },
    ],
    slug: "full-stack-skeleton",
    summary:
      "A dockerized full-stack starter pairing a Go and GraphQL backend with a Next.js frontend, PostgreSQL, and Redis.",
    tech: [
      "Go",
      "TypeScript",
      "Next.js",
      "GraphQL",
      "PostgreSQL",
      "Redis",
      "Docker",
    ],
    title: "Full-Stack Skeleton",
    type: "oss",
  },
  {
    highlighted: false,
    links: {
      github: "https://github.com/gwkline/artestian",
    },
    metrics: [],
    outcome: "Test suites generated from your own examples and types",
    period: "2025",
    role: "Creator & Developer",
    sections: [
      {
        body: "The worst part of writing a test is the first thirty lines of setup. Artestian scaffolds the fixtures and boilerplate so engineers spend their judgment on assertions instead of wiring.",
        point: "automate the scaffolding, keep the judgment",
        topic: "Why",
      },
      {
        body: "A per-project JSON config points Artestian at reference tests and local context—types, utilities, constants. It sends that tight slice to OpenAI or Anthropic and emits idiomatic test files for TypeScript and Go suites.",
        point: "grounded in your own tests and types",
        topic: "How",
      },
    ],
    slug: "artestian",
    summary:
      "A Go CLI that generates idiomatic TypeScript and Go test scaffolding from your own reference tests and types.",
    tech: ["Go"],
    title: "Artestian",
    type: "oss",
  },
  {
    highlighted: false,
    metrics: [],
    outcome: "The site you are reading",
    period: "2025 – Present",
    role: "Creator & Developer",
    sections: [
      {
        body: "Built for speed, restraint, and interactive craft—letting procedural WebGL shaders, interactive system diagrams, live GitHub activity, and bespoke micro-art speak louder than static hero banners.",
        point: "restrained chrome, live craft",
        topic: "Focus",
      },
      {
        body: "TanStack Start and TanStack Router drive type-safe SSR and routing, Tailwind CSS and Base UI handle the interface, and Convex powers live presence, guestbook comments, and arcade leaderboards.",
        point: "typed routes, live state, agent-ready endpoints",
        topic: "Build",
      },
    ],
    slug: "personal-site",
    summary:
      "My home on the web—interactive case studies, WebGL shaders, a 75 Hard marathon log, an endless roguelike, and agent-ready discovery endpoints.",
    tech: ["TypeScript", "TanStack Start", "React", "Tailwind CSS"],
    title: "Personal Site",
    type: "personal",
  },
];

export const PLAYGROUND_COPY = {
  externalItems: {
    tsPattern: {
      description:
        "Upstream type-checking performance work shipped in ts-pattern 5.9.1—cutting type instantiations by 69–82% on large literal unions and 35% on discriminated unions.",
      eyebrow: "Open source · TypeScript",
      href: "https://github.com/gvergnaud/ts-pattern/releases/tag/v5.9.1",
      navDescription: "69–82% fewer type instantiations, shipped in 5.9.1.",
      title: "ts-pattern",
    },
  },
  meta: {
    description:
      "Real-time WebGL shaders, upstream TypeScript & ts-pattern 5.9.1 work, an endless procedural roguelike, and a 75 Hard marathon log.",
    ogDescription:
      "Real-time WebGL shaders, upstream TypeScript work, an endless procedural roguelike, and a 75 Hard marathon log.",
    ogTitle: "Playground — Gavin Kline",
    title: "Playground — Gavin Kline",
  },
  onSiteItems: {
    depths: {
      description:
        "Pick a door, stack relics, and push an endless procedural pixel-art dungeon as deep as your build holds.",
      eyebrow: "Playable · Endless",
      navDescription: "Endless pixel-art roguelike.",
      title: "Depths",
    },
    endurance: {
      description:
        "75 days of daily discipline and NYC Marathon training, plotted mile by mile across all five boroughs.",
      eyebrow: "July–September 2026",
      navDescription: "75 days on the NYC Marathon course.",
      title: "75 Hard",
    },
    storybook: {
      description:
        "Every component, design token, and interaction state powering this site, live in one gallery.",
      eyebrow: "Reference · Living docs",
      navDescription: "Components and tokens for this site.",
      title: "Storybook",
    },
    wallpaper: {
      description:
        "Sculpt flowing light, ASCII waves, contours, and virtual glass in real-time WebGL and export the result.",
      eyebrow: "Interactive · WebGL",
      navDescription: "Real-time WebGL shader & light studio.",
      title: "Wallpaper Lab",
    },
  },
  title: "Playground",
  wallpaperFeature: {
    launchLabel: "Launch lab",
  },
} as const;

export const STORYBOOK_COPY = {
  chapters: {
    alerts: {
      description:
        "Inline callouts for operational notices and hard errors, with an optional action slot.",
      title: "Alert",
    },
    badges: {
      description:
        "Compact status pills in two sizes, with semantic tones and interactive ghost and link variants.",
      title: "Badge",
    },
    buttons: {
      description:
        "Six variants across five sizes, tuned with tactile press states and consistent icon spacing.",
      title: "Button",
    },
    cards: {
      description:
        "Five surface treatments plus an elevated layer, each demonstrated with live site content.",
      title: "Card",
    },
    dither: {
      description:
        "Ordered Bayer-matrix dithering over a single semantic token—the same grain behind the commit tower. Hover a tile to expand the field.",
      title: "Dither",
    },
    feedback: {
      description:
        "Skeleton placeholders, inline spinners, and determinate progress meters for async states.",
      title: "Feedback",
    },
    forms: {
      description:
        "Text inputs and textareas across default, filled, disabled, and invalid focus states.",
      title: "Input",
    },
    headers: {
      description:
        "Page and section headers at every scale, paired with the site’s type stack.",
      title: "Headers",
    },
    identity: {
      description:
        "Avatars, keyboard shortcut caps, hairline rules, and hover tooltips.",
      title: "Identity",
    },
    layout: {
      description:
        "Page shells, article measures, and asymmetric grid splits. Every route composes from these.",
      title: "Layout",
    },
    "micro-type": {
      description:
        "Monospace labels for metadata, tags, and eyebrows—sized and tracked directly from theme tokens.",
      title: "Micro-type",
    },
    stats: {
      description:
        "Tabular metric readouts across bare, paneled, and surface containers.",
      title: "Stat",
    },
    tabs: {
      description:
        "Segmented pill tracks and minimal underline rails for switching views in place.",
      title: "Tabs",
    },
    tokens: {
      description:
        "Semantic CSS variables shared across light and dark modes. Click any swatch to copy its token.",
      title: "Color",
    },
  },
  frame: {
    code: "Code",
    copied: "Copied",
    copy: "Copy code",
    preview: "Preview",
  },
  groups: {
    components: "Components",
    foundations: "Foundations",
    patterns: "Patterns",
  },
  hero: {
    description:
      "Every token, surface, and interactive primitive running gavinkline.com—rendered live from the same source.",
    eyebrow: "Design system",
    source: "View source",
    start: "Start the walkthrough",
    title: "Storybook",
  },
  navLabel: "Storybook sections",
  samples: {
    alerts: {
      action: "View logs",
      errorBody:
        "Two type errors in src/routes/storybook.tsx blocked the production bundle.",
      errorTitle: "Build failed",
      infoBody: "New deploys queue behind the active run until checks clear.",
      infoTitle: "Deploy queued",
    },
    badges: { beta: "Beta", failing: "Failing", passing: "Passing" },
    buttons: {
      continue: "Continue",
      default: "Default",
      deploy: "Deploy",
      disabled: "Disabled",
      large: "Large",
      saving: "Saving",
      small: "Small",
      xs: "Extra small",
    },
    feedback: {
      loading: "Syncing…",
      migration: "Migration complete",
      storage: "Cluster storage",
    },
    forms: {
      apiKey: "API key",
      bio: "Bio",
      bioPlaceholder: "What you build and where you work…",
      displayName: "Handle",
      email: "Email",
      emailPlaceholder: "you@domain.com",
      workspace: "Workspace",
    },
    headers: {
      compactDescription: "Tightened spacing for dense lists and side rails.",
      compactTitle: "Compact section header",
      defaultDescription: "Standard hierarchy for primary content blocks.",
      defaultTitle: "Default section header",
      eyebrow: "Section",
      eyebrowLabel: "Eyebrow label",
      headingFont: "Heading display",
      largeAction: "View all",
      largeDescription: "Reserved for major bands that reset the page rhythm.",
      largeTitle: "Large section header",
      monoFont: "0123456789 · tabular mono",
      pageDescription: "Full page intro with its own hairline divider.",
      pageEyebrow: "Page",
      pageTitle: "Embedded page header",
      sansFont: "Body copy set for fast, unhurried reading.",
    },
    identity: {
      hover: "Hover me",
      left: "Source",
      right: "Preview",
      theme: "Theme",
      themeTooltip: "Switch theme",
      tooltip: "Floats cleanly above the trigger",
    },
    stats: {
      posts: { detail: "Published field notes", label: "Posts" },
      readTime: { detail: "Median session duration", label: "Read time" },
      visitors: { detail: "+12% over last week", label: "Visitors" },
    },
    tabs: {
      line: [
        {
          body: "Line tabs drop the filled track for a crisp underline indicator.",
          label: "Written",
        },
        {
          body: "Production systems, infrastructure, and open-source work.",
          label: "Shipped",
        },
        {
          body: "Talks, podcasts, and engineering leadership notes.",
          label: "Speaking",
        },
      ],
      pill: [
        {
          body: "Pill tabs sit inside a muted track with a raised active state.",
          label: "Overview",
        },
        {
          body: "Latency budgets, query profiles, and traffic trends.",
          label: "Telemetry",
        },
        {
          body: "Environment defaults, tokens, and feature flags.",
          label: "Config",
        },
      ],
    },
  },
  surfaces: {
    default: "Standard card surface for primary content.",
    elevated:
      "Softer shadow and wider radius when a block needs to lift off the page.",
    glass:
      "Translucent blur surface built to stay legible over shaders and dither fields.",
    interactive:
      "Hover sharpens the border and lifts the card to signal a clickable target.",
    muted: "Low-contrast tint for supporting context and secondary links.",
    sunken:
      "Recessed well with an inner shadow for code blocks, commands, and readouts.",
  },
  wall: {
    email: "Email me",
    motion: { replay: "Play", title: "Motion" },
    palette: { title: "Color" },
    profile: { resume: "Resume", role: "Head of Engineering, GovDash" },
    radius: { title: "Radius" },
    say: {
      action: "Open in mail",
      label: "Note",
      placeholder: "What are you building?",
      subject: "Hello from gavinkline.com",
      title: "Say hello",
    },
    theme: {
      options: { dark: "Dark", light: "Light", system: "System" },
      title: "Appearance",
    },
    tsPattern: {
      rows: [
        { label: "Large literal unions (peak)", value: 82 },
        { label: "Large literal unions (floor)", value: 69 },
        { label: "Discriminated unions", value: 35 },
      ],
      title: "Type instantiations cut",
    },
  },
} as const;

export const WRITING_COPY = {
  description:
    "Field notes on engineering leadership, AI agent architecture, and building software that holds up under load.",
  eyebrow: "Field notes",
  meta: {
    description:
      "Field notes from Gavin Kline on engineering leadership, AI agent systems, and building high-leverage software.",
    ogDescription:
      "Field notes from Gavin Kline on engineering leadership, AI agent systems, and building high-leverage software.",
    ogTitle: "Writing — Gavin Kline",
    title: "Writing — Gavin Kline",
  },
  rssLabel: "RSS",
  title: "Writing",
} as const;

export const ROUTE_META = {
  depths: {
    description:
      "An endless pixel-art roguelike with procedural floors, relic builds, and a public arcade leaderboard.",
    ogDescription:
      "Pick a door, stack relics, and chase the public high score in an endless procedural dungeon.",
    ogTitle: "Depths — Gavin Kline",
    title: "Depths — Gavin Kline",
  },
  hard75: {
    description:
      "75 days of daily discipline, marathon miles, and wedding prep—plotted along the NYC Marathon course.",
    ogDescription:
      "75 days from July to September 2026: training for the NYC Marathon and getting ready for my wedding.",
    ogTitle: "75 Hard — Gavin Kline",
    title: "75 Hard — Gavin Kline",
  },
  storybook: {
    description:
      "Live component gallery and design tokens powering gavinkline.com.",
    title: "Storybook — Gavin Kline",
  },
  wallpaperLab: {
    description:
      "Real-time WebGL wallpaper studio: flowing light, ASCII waves, virtual glass, contours, and interference.",
    ogDescription:
      "Compose and export animated WebGL wallpapers from light, glass, and interference.",
    ogTitle: "Wallpaper Lab — Gavin Kline",
    title: "Wallpaper Lab — Gavin Kline",
  },
} as const;

export const AGENT_MARKDOWN_COPY: Record<string, string> = {
  "/": `# ${SITE_META.author}

${HOME_COPY.meta.description}

## Where to go next

- /work: leadership and systems engineering case studies
- /posts: field notes on engineering leadership and AI systems, newest first
- /about: background, working style, and toolkit
- /playground: WebGL shaders, upstream TypeScript work, an endless roguelike, and a 75 Hard marathon log
- /llms.txt: machine-readable index of everything above
`,
  "/75-hard": `# 75 Hard

${ROUTE_META.hard75.description}
`,
  "/about": `# About ${SITE_META.author}

${ABOUT_COPY.lead} ${ABOUT_COPY.sublead}

See /work for shipped systems and /posts for field notes.
`,
  "/playground": `# ${PLAYGROUND_COPY.title}

${PLAYGROUND_COPY.meta.description}
`,
  "/work": `# ${WORK_COPY.title}

${WORK_COPY.meta.description}

See /llms.txt for the full project index.
`,
};
