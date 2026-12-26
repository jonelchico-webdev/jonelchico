"use client";

import { type ReactNode, memo, useEffect, useRef, useState } from "react";
import { formatCount, formatMs } from "../../lib/format";
import { MAX_TOOK, type Requests, filterRequests, generateRequests, sortBySlowest } from "../../lib/requests";
import { useNearViewport } from "../../lib/use-near-viewport";
import { visibleRange } from "../../lib/virtual";

const TOTAL = 100_000;
/** How many rows to draw when virtualising is off. All 100,000 could freeze a phone for good. */
const WITHOUT_LIMIT = 4_000;
const ROW_HEIGHT = 36;
const VIEWPORT_HEIGHT = 360;

const COLUMNS = "grid grid-cols-[minmax(0,1fr)_8.5rem] items-center gap-4 px-4 sm:grid-cols-[minmax(0,1fr)_4rem_13rem] sm:px-6";

/** Hotter means slower. */
const heat = (took: number) => `var(--t${1 + Math.min(6, Math.floor((took / MAX_TOOK) * 7))})`;

const Row = memo(function Row({ data, row, position }: { data: Requests; row: number; position: number }) {
  const took = data.took[row];
  return (
    <div role="row" aria-rowindex={position + 2} className={`${COLUMNS} border-b border-track`} style={{ height: ROW_HEIGHT }}>
      <span role="cell" className="narrow truncate">
        {data.path[row]}
      </span>
      <span role="cell" className={`tabular-nums max-sm:hidden ${data.status[row] >= 400 ? "font-bold" : "text-soft"}`}>
        {data.status[row]}
      </span>
      <span role="cell" className="flex items-center justify-end gap-3 tabular-nums">
        <span aria-hidden="true" className="h-3 flex-1">
          <span
            className="block h-full min-w-0.5 rounded-[1px] forced-color-adjust-none"
            style={{ width: `${(took / MAX_TOOK) * 100}%`, background: heat(took) }}
          />
        </span>
        <span className="w-14 text-right">{took} ms</span>
      </span>
    </div>
  );
});

type View = { rows: Uint32Array; query: string; slowest: boolean; ms: number };

/** The technique behind the "virtualised lists" line above, small enough to poke at. */
export function VirtualTable() {
  const root = useRef<HTMLDivElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const near = useNearViewport(root);

  const [data, setData] = useState<Requests | null>(null);
  const [view, setView] = useState<View>({ rows: new Uint32Array(), query: "", slowest: false, ms: 0 });
  const [scrollTop, setScrollTop] = useState(0);
  const [virtual, setVirtual] = useState(true);
  const [drawMs, setDrawMs] = useState<number | null>(null);

  useEffect(() => {
    if (!near) return;
    const requests = generateRequests(TOTAL);
    setData(requests);
    setView((current) => ({ ...current, rows: filterRequests(requests, "") }));
  }, [near]);

  const show = (change: Partial<Pick<View, "query" | "slowest">>) => {
    if (!data) return;
    const next = { ...view, ...change };
    const started = performance.now();
    let rows = filterRequests(data, next.query);
    if (next.slowest) rows = sortBySlowest(data, rows);
    setView({ ...next, rows, ms: performance.now() - started });
    scroller.current?.scrollTo(0, 0);
    setScrollTop(0);
  };

  const toggleVirtual = () => {
    const started = performance.now();
    setVirtual(!virtual);
    scroller.current?.scrollTo(0, 0);
    setScrollTop(0);
    // The second frame callback runs after the browser has painted the first one.
    requestAnimationFrame(() => requestAnimationFrame(() => setDrawMs(performance.now() - started)));
  };

  const count = virtual ? view.rows.length : Math.min(view.rows.length, WITHOUT_LIMIT);
  const { first, last } = virtual
    ? visibleRange({ scrollTop, viewportHeight: VIEWPORT_HEIGHT, rowHeight: ROW_HEIGHT, count })
    : { first: 0, last: count };

  let status: ReactNode = "Making up 100,000 requests…";
  if (data && !virtual) {
    status = (
      <>
        Every row now exists, so I’ve capped it at {formatCount(WITHOUT_LIMIT)}.{" "}
        {drawMs !== null && <>Drawing them took {formatMs(drawMs)}, and each filter or sort pays that again.</>}
      </>
    );
  } else if (data && (view.query || view.slowest)) {
    status = (
      <>
        {view.rows.length === 0
          ? `No request matches “${view.query}”.`
          : `${formatCount(view.rows.length)} rows, worked out in ${formatMs(view.ms)}.`}
      </>
    );
  } else if (data) {
    status = "Made-up requests. Scroll, filter or sort them: only the rows near the window are ever drawn.";
  }

  return (
    <div ref={root} className="panel overflow-clip">
      <div className="p-4 pb-3 sm:p-6 sm:pb-4">
        <h4 className="heading tabular-nums">
          {formatCount(data ? count : TOTAL)} rows, {data ? formatCount(last - first) : 0} in the page
        </h4>
        <p role="status" className="mt-1.5 min-h-[4.5em] max-w-[60ch] text-[0.9375rem] text-soft sm:min-h-[3em] noscript:hidden">
          {status}
        </p>
        <noscript>
          <p className="mt-1.5 text-soft">Nothing is drawn yet, because this demo needs JavaScript.</p>
        </noscript>
        <div className="mt-3 flex flex-wrap items-center gap-2 noscript:hidden">
          <input
            type="search"
            aria-label="Filter requests"
            placeholder="Filter, e.g. invoices/42"
            value={view.query}
            disabled={!data}
            onChange={(event) => show({ query: event.target.value })}
            className="field min-w-0 flex-1 basis-52 placeholder:text-soft"
          />
          <button
            type="button"
            className="btn btn-small"
            aria-pressed={view.slowest}
            disabled={!data}
            onClick={() => show({ slowest: !view.slowest })}
          >
            Slowest first
          </button>
          <button type="button" role="switch" aria-checked={virtual} className="btn btn-small" disabled={!data} onClick={toggleVirtual}>
            Virtualised: {virtual ? "on" : "off"}
          </button>
        </div>
      </div>

      <div role="table" aria-label="Sample requests" aria-rowcount={count + 1} className="text-[0.9375rem] noscript:hidden">
        <div role="rowgroup">
          <div role="row" aria-rowindex={1} className={`${COLUMNS} border-y border-track py-2 font-[620]`}>
            <span role="columnheader">Request</span>
            <span role="columnheader" className="max-sm:hidden">
              Status
            </span>
            <span role="columnheader" className="text-right">
              Took
            </span>
          </div>
        </div>
        <div
          ref={scroller}
          role="rowgroup"
          tabIndex={0}
          aria-label="Rows, scrollable"
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
          className="overflow-y-auto overscroll-contain contain-strict focus-visible:-outline-offset-3"
          style={{ height: VIEWPORT_HEIGHT }}
        >
          {data && (
            <div role="presentation" className="relative" style={{ height: count * ROW_HEIGHT }}>
              <div role="presentation" style={{ transform: `translateY(${first * ROW_HEIGHT}px)` }}>
                {Array.from({ length: last - first }, (_, i) => (
                  <Row key={view.rows[first + i]} data={data} row={view.rows[first + i]} position={first + i} />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
