export type ExperienceEntry = {
  /** Used for the #link from the career chart. */
  id: string;
  role: string;
  company: string;
  /** As shown. */
  period: string;
  /** For the career chart, as YYYY-MM. Leave `end` out for a current job. */
  start: string;
  end?: string;
  location?: string;
  highlights: string[];
  /** Earlier roles render as a compact row with less visual weight. */
  compact?: boolean;
  /** An interactive piece shown under the highlights. */
  demo?: "virtual-table" | "build-clock";
};

/** Newest first. */
export const experience: ExperienceEntry[] = [
  {
    id: "casting",
    role: "Senior Software Engineer",
    company: "Casting.com",
    period: "Aug 2024 – Present",
    start: "2024-08",
    demo: "virtual-table",
    location: "Remote (US)",
    highlights: [
      "Lead frontend development of complex, performance-sensitive SaaS workflows in React and TypeScript, using Redux Toolkit and React Query to keep client and server state predictable.",
      "Modernised a legacy Material UI v4 app to modern React patterns without disrupting live customers.",
      "Built high-performance UIs: data tables, virtualised lists, infinite scrolling, and drag-and-drop workflows.",
      "Integrated OpenTelemetry with Uptrace across the NestJS/Fastify + Prisma backend, giving the team production traces to debug user-facing issues.",
      "Shipped customer-facing AI features using the OpenAI and Claude APIs with Product, Design, and QA.",
    ],
  },
  {
    id: "berlitz",
    role: "Senior Frontend Developer",
    company: "Berlitz",
    period: "Sep 2021 – Aug 2024",
    start: "2021-09",
    end: "2024-08",
    demo: "build-clock",
    location: "Remote (Australia-based team)",
    highlights: [
      "Led the Gatsby-to-Astro build migration, cutting production builds from 5–10 minutes to under 1 minute.",
      "Co-led a shared component library adopted across product teams in multiple regional markets.",
      "Delivered high-traffic platforms serving millions of annual site visits worldwide.",
      "Mentored 5 engineers through code reviews and React best practices.",
    ],
  },
  {
    id: "white-cloak",
    role: "Frontend Developer",
    company: "White Cloak Technologies",
    period: "Jul 2020 – Aug 2021",
    start: "2020-07",
    end: "2021-08",
    highlights: [
      "Built reusable React components and shared UI libraries across multiple client projects.",
    ],
    compact: true,
  },
  {
    id: "icefox",
    role: "Frontend Developer",
    company: "Icefox Technology",
    period: "Aug 2019 – Mar 2020",
    start: "2019-08",
    end: "2020-03",
    highlights: [
      "Built React features on GraphQL with Apollo Client, plus reusable component systems.",
    ],
    compact: true,
  },
];
