"use client";

import { type CSSProperties, useState } from "react";

type NodeId = "browser" | "gateway" | "emr" | "db" | "files" | "admin";
type EdgeId = "browser-gateway" | "gateway-emr" | "emr-db" | "browser-files" | "gateway-admin" | "admin-emr";
type Point = [x: number, y: number];

/** Positions in percent of the diagram, for the wide and the tall layout. */
const NODES: Record<NodeId, { name: string; kind: string; wide: Point; tall: Point }> = {
  browser: { name: "Browser", kind: "Clinic staff", wide: [11, 24], tall: [27, 10] },
  gateway: { name: "API gateway", kind: "Fastify", wide: [37, 24], tall: [27, 37] },
  emr: { name: "EMR backend", kind: "NestJS", wide: [63, 24], tall: [27, 64] },
  db: { name: "Database", kind: "PostgreSQL", wide: [89, 24], tall: [27, 90] },
  files: { name: "File storage", kind: "Cloudflare R2", wide: [11, 78], tall: [75, 10] },
  admin: { name: "Admin API", kind: "NestJS", wide: [50, 78], tall: [75, 50] },
};

const EDGES: Record<EdgeId, [NodeId, NodeId]> = {
  "browser-gateway": ["browser", "gateway"],
  "gateway-emr": ["gateway", "emr"],
  "emr-db": ["emr", "db"],
  "browser-files": ["browser", "files"],
  "gateway-admin": ["gateway", "admin"],
  "admin-emr": ["admin", "emr"],
};

type Step = { at: NodeId; does: string };
type Journey = { title: string; edges: EdgeId[]; steps: Step[]; refusedAt?: NodeId };

const JOURNEYS: Journey[] = [
  {
    title: "Open a patient’s record",
    edges: ["browser-gateway", "gateway-emr", "emr-db"],
    steps: [
      { at: "gateway", does: "Checks this address isn’t flooding the service, then passes the request on." },
      { at: "emr", does: "Checks the person’s role, and that the patient belongs to their clinic." },
      { at: "db", does: "Returns the record with its clinical fields still encrypted." },
      { at: "emr", does: "Decrypts those fields and sends the record back." },
    ],
  },
  {
    title: "Attach a file",
    edges: ["browser-gateway", "gateway-emr", "browser-files"],
    steps: [
      { at: "gateway", does: "Passes on a small request to upload, without the file itself." },
      { at: "emr", does: "Checks access and signs a link that allows this one upload and soon expires." },
      { at: "files", does: "Takes the file straight from the browser. It never touches the API servers." },
    ],
  },
  {
    title: "Verify a doctor’s licence",
    edges: ["browser-gateway", "gateway-admin", "admin-emr", "emr-db"],
    steps: [
      { at: "gateway", does: "Sends platform staff to their own service, kept apart from the clinics’ one." },
      { at: "admin", does: "Records the decision in an audit log." },
      { at: "emr", does: "Accepts the change only with a token made for this one service, which soon expires." },
      { at: "db", does: "Stores the doctor’s new status." },
    ],
  },
  {
    title: "Call an internal route",
    edges: ["browser-gateway"],
    refusedAt: "gateway",
    steps: [
      {
        at: "gateway",
        does: "Answers “not found”. Routes meant for service-to-service calls don’t exist as far as the outside world can tell.",
      },
    ],
  },
];

function Lines({ layout, active, className }: { layout: "wide" | "tall"; active: EdgeId[]; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className={`absolute inset-0 size-full ${className}`}>
      {(Object.keys(EDGES) as EdgeId[]).map((id) => {
        const [from, to] = EDGES[id].map((node) => NODES[node][layout]);
        const on = active.includes(id);
        return (
          <line
            key={id}
            x1={from[0]}
            y1={from[1]}
            x2={to[0]}
            y2={to[1]}
            vectorEffect="non-scaling-stroke"
            className={on ? "stroke-ink" : "stroke-line"}
            strokeWidth={on ? 3 : 1.5}
          />
        );
      })}
    </svg>
  );
}

/** How KonsulTech's services handle a few typical requests. */
export function RequestPath() {
  const [selected, setSelected] = useState(0);
  const journey = JOURNEYS[selected];
  const involved = new Set<NodeId>(["browser", ...journey.steps.map((step) => step.at)]);

  return (
    <div className="panel p-4 sm:p-6">
      <h2 className="heading">Follow a request</h2>
      <div className="mt-4 flex flex-wrap gap-2 noscript:hidden">
        {JOURNEYS.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            className="btn btn-small"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            {title}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="relative h-[27rem] sm:h-72 lg:h-80">
          <Lines layout="wide" active={journey.edges} className="max-sm:hidden" />
          <Lines layout="tall" active={journey.edges} className="sm:hidden" />
          {(Object.keys(NODES) as NodeId[]).map((id) => {
            const { name, kind, wide, tall } = NODES[id];
            const refused = journey.refusedAt === id;
            const stepNumbers = journey.steps.flatMap(({ at }, index) => (at === id ? [index + 1] : []));
            return (
              <div
                key={id}
                className={`absolute top-[var(--ty)] left-[var(--tx)] w-[8.25rem] -translate-1/2 rounded-[4px] px-2 py-2.5 text-center leading-tight forced-color-adjust-none sm:top-[var(--wy)] sm:left-[var(--wx)] sm:w-[21%] ${
                  involved.has(id) ? "bg-ink text-ground" : "bg-track"
                }`}
                style={
                  {
                    "--tx": `${tall[0]}%`,
                    "--ty": `${tall[1]}%`,
                    "--wx": `${wide[0]}%`,
                    "--wy": `${wide[1]}%`,
                  } as CSSProperties
                }
              >
                <span aria-hidden="true" className="absolute bottom-full left-0 pb-1 font-[640] text-ink">
                  {stepNumbers.join(", ")}
                </span>
                <span className="narrow block font-[640]">{name}</span>
                <span className="narrow block text-[0.875rem]">{refused ? "Refuses" : kind}</span>
              </div>
            );
          })}
        </div>

        <ol aria-live="polite" className="grid content-start gap-4">
          {journey.steps.map(({ at, does }, index) => (
            <li key={`${selected}-${index}`} className="grid grid-cols-[1.75rem_1fr]">
              <span aria-hidden="true" className="font-[640] tabular-nums">
                {index + 1}
              </span>
              <span>
                <strong className="font-[640]">{NODES[at].name}</strong>
                <span className="block text-soft">{does}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
