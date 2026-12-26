"use client";

import { formatMs } from "../lib/format";
import { useVitals } from "../lib/vitals";

/** The limits Google calls "good" for the first paint, the slowest response and layout shift. */
const GOOD = { readable: 1800, response: 200, shift: 0.1 };

/** How this visit went, against the limits Google calls good. */
export function SessionReport() {
  const { hydrated, readable, slowest, interacted, shift, unseen, measures } = useVitals();

  const steady = shift < 0.0005;
  const rows = [
    unseen === null &&
      readable !== null && {
        label: "Time until you could read it",
        value: formatMs(readable),
        limit: "1.8 s",
        share: readable / GOOD.readable,
        color: "var(--t2)",
      },
    measures.interactions && {
      label: "Slowest click or key press",
      // The browser doesn't report anything quicker than one frame.
      value: slowest !== null ? formatMs(slowest) : interacted ? "Under 16 ms" : "None yet",
      limit: "200 ms",
      share: (slowest ?? (interacted ? 8 : 0)) / GOOD.response,
      color: "var(--t4)",
    },
    measures.shift && {
      label: "How much the layout jumped",
      value: steady ? "None" : shift.toFixed(3),
      limit: "0.1",
      share: steady ? 0 : shift / GOOD.shift,
      color: "var(--ink)",
    },
  ].filter((row) => row !== false);

  return (
    <div className="noscript:hidden">
      <h3 className="heading">How the site did while you were here</h3>
      <dl className="mt-6 grid min-h-[15rem] content-start gap-5">
        {hydrated !== null &&
          rows.map(({ label, value, limit, share, color }) => (
            <div key={label} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4">
              <dt>{label}</dt>
              <dd className="font-[640] tabular-nums">{value}</dd>
              <dd className="col-span-2 text-[0.9375rem] text-soft">
                <span aria-hidden="true" className="span-track mt-1.5 mb-1 block h-4 overflow-clip">
                  {share > 0 && (
                    <span className="span-bar" style={{ left: 0, width: `${Math.min(share, 1) * 100}%`, background: color }} />
                  )}
                </span>
                {share > 1 ? `Over the ${limit} that Google calls good` : `Good is anything up to ${limit}`}
              </dd>
            </div>
          ))}
      </dl>
      <p className="mt-5 max-w-[56ch] text-[0.9375rem] text-soft">
        Measured by your browser, against the limits Google sets for a good page. The numbers stay with you:
        nothing here is sent or stored.
      </p>
    </div>
  );
}
