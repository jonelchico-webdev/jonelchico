"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { formatClock } from "../../lib/format";

const MINUTE = 60_000;
const AXIS_MINUTES = 10;

const percent = (minutes: number) => `${(Math.min(minutes, AXIS_MINUTES) / AXIS_MINUTES) * 100}%`;

function verdict(ms: number): string {
  if (ms < MINUTE) return "Astro’s will be done before your visit reaches 1:00.";
  if (ms < 5 * MINUTE) return `Astro’s is done. Gatsby’s needs at least another ${formatClock(5 * MINUTE - ms)}.`;
  if (ms < AXIS_MINUTES * MINUTE) {
    return `Astro’s finished long ago. Gatsby’s may need up to another ${formatClock(AXIS_MINUTES * MINUTE - ms)}.`;
  }
  return "By now even the slowest Gatsby build is done. Thanks for staying this long.";
}

/** Before and after build times on one axis, with the visitor's own time on the site for scale. */
export function BuildClock() {
  const root = useRef<HTMLDivElement>(null);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    let timer: number | undefined;
    const tick = () => setElapsed(performance.now());
    const observer = new IntersectionObserver((entries) => {
      window.clearInterval(timer);
      // A busy browser can report several changes in one call. Only the latest still holds.
      if (entries.at(-1)?.isIntersecting) {
        tick();
        timer = window.setInterval(tick, 1000);
      }
    });
    if (root.current) observer.observe(root.current);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, []);

  const visit = percent(elapsed / MINUTE);

  return (
    <div ref={root} className="panel p-4 [--label:7.25rem] sm:p-6 sm:[--label:10rem]">
      <h4 className="heading">One production build, before and after</h4>
      <p className="mt-1.5 min-h-[4.5em] max-w-[60ch] text-[0.9375rem] text-soft tabular-nums sm:min-h-[3em] noscript:hidden">
        Say both builds started when you opened this site. {verdict(elapsed)}
      </p>

      <div className="relative mt-3">
        <dl className="grid gap-2.5">
          <BuildRow label="Gatsby" value="5 to 10 minutes">
            <span className="span-bar" style={{ left: 0, width: "50%", background: "var(--t6)" }} />
            <span
              className="span-bar"
              style={{
                left: "50%",
                width: "50%",
                background: "repeating-linear-gradient(115deg, var(--t6) 0 3px, transparent 3px 9px)",
              }}
            />
          </BuildRow>
          <BuildRow label="Astro" value="Under 1 minute">
            <span className="span-bar" style={{ left: 0, width: percent(1), background: "var(--t2)" }} />
          </BuildRow>
          <BuildRow label="Your visit" value={formatClock(elapsed)} className="noscript:hidden">
            <span className="span-bar bg-ink" style={{ left: 0, width: visit }} />
          </BuildRow>
        </dl>
        <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-[var(--label)] noscript:hidden">
          <div className="absolute inset-y-0 border-l-2 border-ink" style={{ left: visit }} />
        </div>
      </div>

      <div
        aria-hidden="true"
        className="mt-1.5 grid h-6 grid-cols-[var(--label)_minmax(0,1fr)] text-[0.9375rem] leading-6 text-soft tabular-nums"
      >
        <span className="narrow">Minutes</span>
        <div className="relative">
          {[0, 2, 4, 6, 8].map((minute) => (
            <span key={minute} className="absolute border-l border-line pl-1.5" style={{ left: percent(minute) }}>
              {minute}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

type BuildRowProps = { label: string; value: string; className?: string; children: ReactNode };

function BuildRow({ label, value, className = "", children }: BuildRowProps) {
  return (
    <div
      className={`grid grid-cols-[var(--label)_minmax(0,1fr)] grid-rows-[1.375rem_1.375rem] text-[0.9375rem] leading-[1.375rem] ${className}`}
    >
      <dt className="font-[640]">{label}</dt>
      <dd className="narrow col-start-1 row-start-2 text-soft tabular-nums">{value}</dd>
      <dd aria-hidden="true" className="span-track col-start-2 row-span-2 row-start-1">
        {children}
      </dd>
    </div>
  );
}
