export type TraceRowId = "connect" | "server" | "html" | "styles" | "font" | "scripts" | "hydrate";

export type TraceRow = {
  id: TraceRowId;
  start: number;
  end: number;
  /** Compressed size, when the row is a download. */
  bytes: number;
  files: number;
};

export type LoadTrace = {
  rows: TraceRow[];
  /** Length of the time axis, in ms. */
  end: number;
  /** When the text first appeared. Missing if the browser can't say, or if nobody was looking. */
  readable?: number;
};

type NavigationTiming = Pick<
  PerformanceNavigationTiming,
  "requestStart" | "responseStart" | "responseEnd" | "encodedBodySize"
>;
type ResourceTiming = Pick<
  PerformanceResourceTiming,
  "name" | "startTime" | "responseEnd" | "encodedBodySize"
>;

type TraceInput = {
  navigation: NavigationTiming;
  resources: ResourceTiming[];
  /** When React finished attaching to the page. */
  hydrated: number;
  readable?: number;
};

const extension = (url: string) => /\.(\w+)(?:[?#]|$)/.exec(url)?.[1] ?? "";

/** Turns the browser's own timing entries into the rows of the load chart. All times are ms since navigation. */
export function buildTrace({ navigation, resources, hydrated, readable }: TraceInput): LoadTrace {
  // Anything that finished after hydration (lazy images, prefetched pages) wasn't part of the load.
  const during = resources.filter((r) => r.responseEnd <= hydrated);

  const group = (id: TraceRowId, ext: string): TraceRow => {
    const files = during.filter((r) => extension(r.name) === ext);
    if (files.length === 0) {
      return { id, start: navigation.responseEnd, end: navigation.responseEnd, bytes: 0, files: 0 };
    }
    return {
      id,
      start: Math.min(...files.map((f) => f.startTime)),
      end: Math.max(...files.map((f) => f.responseEnd)),
      bytes: files.reduce((sum, f) => sum + f.encodedBodySize, 0),
      files: files.length,
    };
  };

  const scripts = group("scripts", "js");
  const phase = (id: TraceRowId, start: number, end: number, bytes = 0): TraceRow => ({
    id,
    start: Math.min(start, end),
    end,
    bytes,
    files: bytes > 0 ? 1 : 0,
  });

  const rows = [
    phase("connect", 0, navigation.requestStart),
    phase("server", navigation.requestStart, navigation.responseStart),
    phase("html", navigation.responseStart, navigation.responseEnd, navigation.encodedBodySize),
    group("styles", "css"),
    group("font", "woff2"),
    scripts,
    phase("hydrate", Math.max(scripts.end, navigation.responseEnd), hydrated),
  ];

  return { rows, readable, end: Math.max(readable ?? 0, ...rows.map((row) => row.end)) };
}
