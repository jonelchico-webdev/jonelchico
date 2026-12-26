import { useSyncExternalStore } from "react";

/**
 * Measures how this site performs for the person looking at it. The load chart in the hero and the
 * report above the contact details both read from here. Nothing is sent anywhere.
 */
export type Vitals = {
  /** All times are ms since the visitor opened the site. */
  hydrated: number | null;
  /** When the text first appeared. */
  readable: number | null;
  /** The longest the page has taken to respond to a click, tap or key press. */
  slowest: number | null;
  /** Whether there has been a click, tap or key press to time. */
  interacted: boolean;
  shift: number;
  /** Why the page first loaded out of sight, if it did. "Readable" says nothing about the visitor then. */
  unseen: "background" | "preloaded" | null;
  /** What this browser is able to report. Chrome reports everything, others vary. */
  measures: { interactions: boolean; shift: boolean };
};

const initial: Vitals = {
  hydrated: null,
  readable: null,
  slowest: null,
  interacted: false,
  shift: 0,
  unseen: null,
  measures: { interactions: false, shift: false },
};

let vitals = initial;
let started = false;
const listeners = new Set<() => void>();

function update(change: Partial<Vitals>) {
  vitals = { ...vitals, ...change };
  listeners.forEach((listener) => listener());
}

type EventTiming = PerformanceEntry & { interactionId?: number };
type LayoutShift = PerformanceEntry & { value: number; hadRecentInput: boolean };
/** Chrome can load a page before the visitor asks for it. Other browsers leave these out. */
type Navigation = PerformanceNavigationTiming & { activationStart?: number };
type MaybePrerendering = Document & { prerendering?: boolean };

function whyUnseen(): Vitals["unseen"] {
  const [navigation] = performance.getEntriesByType("navigation") as Navigation[];
  if ((document as MaybePrerendering).prerendering || navigation?.activationStart) return "preloaded";
  const [firstVisibility] = performance.getEntriesByType("visibility-state");
  const hidden = firstVisibility ? firstVisibility.name === "hidden" : document.hidden;
  return hidden ? "background" : null;
}

function observe<Entry extends PerformanceEntry>(
  type: string,
  onEntry: (entry: Entry) => void,
  options?: { durationThreshold: number },
): boolean {
  if (typeof PerformanceObserver === "undefined") return false;
  if (!PerformanceObserver.supportedEntryTypes?.includes(type)) return false;
  new PerformanceObserver((list) => (list.getEntries() as Entry[]).forEach(onEntry)).observe({
    type,
    buffered: true,
    ...options,
  } as PerformanceObserverInit);
  return true;
}

/** Called once the page has hydrated. Only the first call does anything. */
export function startVitals() {
  if (started) return;
  started = true;

  update({ hydrated: performance.now(), unseen: whyUnseen() });

  // The HTML holds all the text and shows it in a fallback font at first, so the first paint can be read.
  // The largest paint is no use here: a photo that shows up later can replace it.
  observe("paint", (entry) => {
    if (entry.name === "first-contentful-paint") update({ readable: entry.startTime });
  });

  for (const type of ["click", "keydown"]) {
    window.addEventListener(type, () => update({ interacted: true }), { once: true, capture: true });
  }
  const interactions = observe<EventTiming>(
    "event",
    (entry) => {
      // Browsers that number interactions mark everything else (hovering, say) with a 0.
      if (entry.interactionId === 0) return;
      if (entry.interactionId === undefined && !/^(click|keydown|pointerup)$/.test(entry.name)) return;
      if (entry.duration > (vitals.slowest ?? 0)) update({ slowest: entry.duration });
    },
    { durationThreshold: 16 },
  );

  // Scored the way Google does it: the worst burst of shifts, not the running total.
  let burst = 0;
  let burstStart = 0;
  let lastShift = -Infinity;
  const shift = observe<LayoutShift>("layout-shift", (entry) => {
    if (entry.hadRecentInput) return;
    const sameBurst = entry.startTime - lastShift < 1000 && entry.startTime - burstStart < 5000;
    if (!sameBurst) {
      burst = 0;
      burstStart = entry.startTime;
    }
    burst += entry.value;
    lastShift = entry.startTime;
    if (burst > vitals.shift) update({ shift: burst });
  });

  update({ measures: { interactions, shift } });
}

export const getVitals = () => vitals;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useVitals = () => useSyncExternalStore(subscribe, getVitals, () => initial);
