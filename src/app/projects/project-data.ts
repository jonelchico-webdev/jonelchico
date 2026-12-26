import type { StaticImageData } from "next/image";
import b1t1 from "./images/b1t1.webp";
import b1t1PhoneOpen from "./images/b1t1-phone-open.webp";
import b1t1PhoneWrapped from "./images/b1t1-phone-wrapped.webp";
import konsultech from "./images/konsultech.webp";
import tTrackerCalendar from "./images/t-tracker-calendar.webp";
import tTrackerDashboard from "./images/t-tracker-dashboard.webp";

export type ProjectImage = {
  src: StaticImageData;
  alt: string;
  caption?: string;
  /** For a wide picture too detailed for a phone: the point to crop to there, as a CSS object-position. */
  phoneCrop?: string;
};

export type ProjectCaseStudy = {
  slug: string;
  title: string;
  kind: string;
  role: string;
  /** Used on the home page, at the top of the case study, and as its search description. */
  summary: string;
  image: ProjectImage;
  /** Gives the picture the full width on the home page, rather than sitting it beside the text. */
  wide?: boolean;
  /** An interactive piece under the project on the home page. */
  homeDemo?: "sealed-note";
  /** An interactive piece at the top of the case study. */
  demo?: "request-path" | "frame-scrubber";
  /** What was built and why, one idea each. */
  decisions: { title: string; body: string }[];
  /** More pictures. With a title they sit in a row beside it, without one they take the full width. */
  gallery?: { title?: string; images: ProjectImage[] };
  technologies: string[];
  liveUrl: string;
  repoUrl?: string;
};

export const projectCaseStudies: ProjectCaseStudy[] = [
  {
    slug: "konsultech",
    title: "KonsulTech",
    kind: "Multi-clinic EMR",
    role: "Backend owner, one of two engineers",
    summary:
      "Backend owner (one of two engineers) for a multi-clinic EMR used by Philippine clinics. Designed a three-service architecture — a Fastify API gateway, the EMR backend, and a platform admin API — with field-level AES-256-GCM encryption of patient data, per-facility RBAC, and file uploads via Cloudflare R2 presigned URLs. Covered by 200+ end-to-end tests.",
    image: {
      src: konsultech,
      alt: "KonsulTech’s sample screens: a weekly appointment calendar, a prescription being written, and a patient’s clinical notes",
      caption: "Sample screens from konsultech.app. None of it is a real patient’s record.",
    },
    homeDemo: "sealed-note",
    demo: "request-path",
    decisions: [
      {
        title: "One way in",
        body: "Browsers only ever talk to the gateway. It limits how much any one address can ask for and hides the routes meant for service-to-service calls, so the two services behind it have less to defend against.",
      },
      {
        title: "Encrypt the fields, not just the disk",
        body: "Clinical notes, prescriptions and lab results are encrypted with AES-256-GCM before they reach PostgreSQL. Someone with a copy of the database still couldn’t read them.",
      },
      {
        title: "Records that stay true",
        body: "Clinics move and doctors’ details change. Each consultation keeps a write-once copy of those details as they were on the day, so past records and printed prescriptions never change.",
      },
      {
        title: "Each clinic sees its own patients",
        body: "Roles decide what someone can do, and every query is scoped to the facilities they belong to. A doctor who works at two clinics switches between them.",
      },
      {
        title: "Admin kept apart",
        body: "Verifying doctors happens in a separate platform service. It reaches the EMR backend with short-lived tokens that work nowhere else, and it logs every decision.",
      },
      {
        title: "Tested from the outside",
        body: "More than 200 end-to-end tests cover the services the way a browser would use them.",
      },
    ],
    technologies: ["NestJS", "TypeScript", "PostgreSQL", "Prisma", "Fastify", "Cloudflare R2", "JWT", "Swagger", "Jest"],
    liveUrl: "https://konsultech.app",
  },
  {
    slug: "b1t1-shawarma",
    title: "B1T1 Shawarma",
    kind: "Franchise brand site",
    role: "Frontend development",
    summary:
      "A brand site for a franchise food chain, with menu, promos, a branch finder, and franchise inquiries. GSAP-driven animations tuned to stay smooth on mid-range phones for a mostly mobile audience.",
    image: {
      src: b1t1,
      alt: "The B1T1 homepage mid-scroll: a shawarma wrap separated into labelled layers of garlic sauce, cheese sauce, cucumber, onions, beef and pita",
      phoneCrop: "54% 50%",
    },
    wide: true,
    demo: "frame-scrubber",
    decisions: [
      {
        title: "Photos, not video",
        body: "Scrolling unwraps the shawarma by drawing up to 200 photos to a canvas. Unlike a video, it can run forwards, backwards or stop on any frame, following the visitor’s thumb.",
      },
      {
        title: "A lighter set for phones",
        body: "Phones get their own near-square crop with fewer photos, at under half the weight of the desktop set. High-density desktop screens get a larger one.",
      },
      {
        title: "Never stuck on a loading screen",
        body: "The page opens once the first pass of photos is in. If the connection is too slow for that, it opens after six seconds anyway and keeps loading behind the scenes.",
      },
      {
        title: "A still photo when that’s kinder",
        body: "Anyone who has asked their device for less motion or less data gets a single photo and an ordinary scroll.",
      },
    ],
    gallery: {
      title: "The same page on a phone",
      images: [
        {
          src: b1t1PhoneWrapped,
          alt: "The B1T1 homepage on a phone, with the shawarma still wrapped",
          caption: "Before scrolling",
        },
        {
          src: b1t1PhoneOpen,
          alt: "The same page after scrolling, with the shawarma separated into labelled layers",
          caption: "Half a scroll later",
        },
      ],
    },
    technologies: ["JavaScript", "Vite", "GSAP"],
    liveUrl: "https://b1t1shawarma.com",
  },
  {
    slug: "t-tracker",
    title: "T-Tracker",
    kind: "Task manager",
    role: "Built end to end",
    summary:
      "A task manager with a dashboard and calendar view, Supabase auth and data, and PDF export via jsPDF. A small, complete product, built end to end.",
    image: {
      src: tTrackerDashboard,
      alt: "The T-Tracker dashboard: counts of tasks to do, in progress and done above a list that can be dragged into order",
      caption: "The dashboard, with sample tasks.",
    },
    decisions: [
      {
        title: "Privacy in the database",
        body: "PostgreSQL row-level security means each person can only read or change their own tasks. The rule holds even if the interface has a bug.",
      },
      {
        title: "Dragging feels instant",
        body: "Reordering updates the list straight away and saves the new order behind it, so nobody waits on the network to move a task.",
      },
      {
        title: "Days you can move work between",
        body: "The calendar marks each day by the kind of work on it. A task that didn’t happen can move to another date.",
      },
      {
        title: "A day you can hand over",
        body: "Any day can be previewed and exported as a PDF summary. The browser builds the file itself with jsPDF.",
      },
    ],
    gallery: {
      images: [
        {
          src: tTrackerCalendar,
          alt: "The T-Tracker calendar: a month view beside the selected day’s summary and tasks",
          caption: "The calendar and day summary, with sample tasks.",
        },
      ],
    },
    technologies: ["React", "Vite", "JavaScript", "Supabase", "Tailwind CSS", "React Router", "jsPDF"],
    liveUrl: "https://t-tracker-seven.vercel.app",
    repoUrl: "https://github.com/jonelchico-webdev/t-tracker",
  },
];
