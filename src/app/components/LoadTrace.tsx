"use client";

import { type CSSProperties, type KeyboardEvent, useEffect, useRef, useState } from "react";
import { formatKb, formatMs } from "../lib/format";
import { type LoadTrace as Trace, type TraceRow, type TraceRowId, buildTrace } from "../lib/trace";
import { getVitals } from "../lib/vitals";

/** How long the replay takes, whatever the real load time was. */
const REPLAY_MS = 1600;

const ROWS: { id: TraceRowId; label: string; detail: (row: TraceRow) => string }[] = [
  {
    id: "connect",
    label: "Connect",
    detail: () => "Finding the server and agreeing on encryption. It’s close to zero if your browser already had a connection open.",
  },
  {
    id: "server",
    label: "Server",
    detail: () => "Waiting for the first byte. Every page here is built ahead of time, so the server only has to hand over a file.",
  },
  {
    id: "html",
    label: "HTML",
    detail: ({ bytes }) => `${formatKb(bytes)} holding the whole page. Switch JavaScript off and everything but the demos still works.`,
  },
  {
    id: "styles",
    label: "Styles",
    detail: ({ bytes }) => `${formatKb(bytes)} of CSS. Apart from the HTML, it’s the only thing the first paint waits for.`,
  },
  {
    id: "font",
    label: "Font",
    detail: ({ bytes }) =>
      `${formatKb(bytes)} covering every weight and width on the site. Until it lands, text shows in a fallback resized to match, so almost nothing moves when it does.`,
  },
  {
    id: "scripts",
    label: "Scripts",
    detail: ({ bytes, files }) =>
      `${formatKb(bytes)} of JavaScript in ${files} files, fetched without holding up the page. Most of it is React and Next.js. The rest runs the demos further down.`,
  },
  {
    id: "hydrate",
    label: "Hydrate",
    detail: () => "React attaches itself to the HTML that’s already on screen. From here on, everything responds.",
  },
];

function readTrace(): Trace | null {
  const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
  const { hydrated, readable, unseen } = getVitals();
  if (!navigation || hydrated === null) return null;
  return buildTrace({
    navigation,
    resources: performance.getEntriesByType("resource") as PerformanceResourceTiming[],
    hydrated,
    readable: unseen || readable === null ? undefined : readable,
  });
}

const UNSEEN = {
  background: "You opened this in a background tab, where browsers hold back painting. ",
  preloaded: "Your browser started loading this before you asked for it, so it isn’t how long you waited. ",
};

function summary({ readable }: Trace): string {
  const { unseen } = getVitals();
  let context = "";
  if (unseen) context = UNSEEN[unseen];
  else if (readable !== undefined) {
    context = `The line marks when you could read the page, ${formatMs(readable)} in. Anything to its right finished while the text was already in front of you. `;
  }
  return `${context}Pick a row to see what it did.`;
}

/** A waterfall of this visit's own page load, read from the browser's timing entries. */
export function LoadTrace() {
  const [trace, setTrace] = useState<Trace | null>(null);
  const [active, setActive] = useState<TraceRowId | null>(null);
  const [run, setRun] = useState(0);
  const tabs = useRef(new Map<TraceRowId, HTMLButtonElement>());

  useEffect(() => {
    let timer: number | undefined;
    // Paint times are delivered to observers shortly after they subscribe, so give them a moment.
    const read = () => {
      timer = window.setTimeout(() => setTrace(readTrace()), 100);
    };
    if (document.readyState === "complete") read();
    else window.addEventListener("load", read, { once: true });
    return () => {
      window.removeEventListener("load", read);
      window.clearTimeout(timer);
    };
  }, []);

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const target = {
      ArrowDown: Math.min(index + 1, ROWS.length - 1),
      ArrowUp: Math.max(index - 1, 0),
      Home: 0,
      End: ROWS.length - 1,
    }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    tabs.current.get(ROWS[target].id)?.focus();
  };

  const percent = (ms: number) => (trace ? (ms / trace.end) * 100 : 0);
  const replayTime = (ms: number) => (trace ? `${Math.round((ms / trace.end) * REPLAY_MS)}ms` : "0ms");
  const rowFor = (id: TraceRowId) => trace?.rows.find((row) => row.id === id);
  const activeRow = active && rowFor(active);
  const readableAt = percent(trace?.readable ?? 0);

  return (
    <section
      aria-labelledby="trace-title"
      className="[--label:4.25rem] [--value:3.75rem] sm:[--label:6.5rem] sm:[--value:4.75rem]"
    >
      <div className="flex items-center justify-between gap-4">
        <h2 id="trace-title" className="font-[640]">
          How this site loaded in your browser
        </h2>
        <button type="button" className="btn btn-small noscript:hidden" onClick={() => setRun(run + 1)} disabled={!trace}>
          Replay
        </button>
      </div>

      <div key={run} className={`relative mt-1 pt-7 noscript:hidden ${trace ? "replay" : ""}`}>
        <div role="tablist" aria-orientation="vertical" aria-labelledby="trace-title">
          {ROWS.map(({ id, label }, index) => {
            const row = rowFor(id);
            const length = row ? row.end - row.start : 0;
            return (
              <button
                key={id}
                ref={(node) => {
                  if (node) tabs.current.set(id, node);
                  else tabs.current.delete(id);
                }}
                type="button"
                role="tab"
                id={`trace-${id}`}
                aria-controls="trace-detail"
                aria-selected={active === id}
                tabIndex={active === id || (active === null && index === 0) ? 0 : -1}
                onFocus={() => setActive(id)}
                onClick={() => setActive(id)}
                onPointerEnter={(event) => event.pointerType === "mouse" && setActive(id)}
                onKeyDown={(event) => onKeyDown(event, index)}
                className="grid h-9 w-full cursor-pointer grid-cols-[var(--label)_minmax(0,1fr)_var(--value)] items-center text-left text-[0.9375rem] focus-visible:outline-offset-0 sm:text-base"
              >
                <span className={`narrow ${active === id ? "font-bold" : ""}`}>{label}</span>
                <span className="span-track h-7">
                  {row && (
                    <span
                      className="span-bar"
                      style={
                        {
                          left: `${percent(row.start)}%`,
                          width: `${percent(length)}%`,
                          background: `var(--t${index + 1})`,
                          "--delay": replayTime(row.start),
                          "--length": replayTime(length),
                        } as CSSProperties
                      }
                    />
                  )}
                </span>
                <span
                  className="span-value text-right tabular-nums"
                  style={{ "--delay": replayTime(row?.end ?? 0) } as CSSProperties}
                >
                  {row && formatMs(length)}
                  {row && (
                    <span className="sr-only">
                      , from {formatMs(row.start)} to {formatMs(row.end)}
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>

        {trace?.readable !== undefined && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-[var(--value)] left-[var(--label)]"
          >
            <div
              className="span-moment absolute inset-y-0 border-l-2 border-ink"
              style={{ left: `${readableAt}%`, "--delay": replayTime(trace.readable) } as CSSProperties}
            >
              <span
                className={`absolute top-0 text-[0.9375rem] leading-6 whitespace-nowrap ${
                  readableAt > 55 ? "right-2" : "left-2"
                }`}
              >
                Readable at {formatMs(trace.readable)}
              </span>
            </div>
          </div>
        )}
      </div>

      <p
        id="trace-detail"
        role="tabpanel"
        aria-labelledby={active ? `trace-${active}` : "trace-title"}
        className="mt-3 min-h-[8rem] max-w-[68ch] text-[0.9375rem] text-soft sm:min-h-[3.25rem] noscript:hidden"
      >
        {activeRow ? ROWS.find(({ id }) => id === active)?.detail(activeRow) : trace ? summary(trace) : "Measuring…"}
      </p>
      <noscript>
        <p className="mt-2 text-soft">
          Your browser draws this chart itself, so it needs JavaScript. The writing on this site doesn’t.
        </p>
      </noscript>
    </section>
  );
}
