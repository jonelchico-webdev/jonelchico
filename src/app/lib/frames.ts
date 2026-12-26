const STEPS = [8, 4, 2, 1];

/**
 * Coarse-to-fine order: every 8th frame, then every 4th, every 2nd, then the rest.
 * A scrubber is usable after the first pass and only gets smoother from there.
 */
export function loadOrder(count: number): number[] {
  const order = new Set<number>();
  for (const step of STEPS) {
    for (let i = 0; i < count; i += step) order.add(i);
  }
  return [...order];
}

/** Which pass brings a frame in, from 0 (the first) to 3. */
export const passOf = (index: number): number => STEPS.findIndex((step) => index % step === 0);

/** The closest frame that has arrived, or -1 if none has. */
export function nearestLoaded(loaded: readonly boolean[], wanted: number): number {
  for (let distance = 0; distance < loaded.length; distance++) {
    if (loaded[wanted - distance]) return wanted - distance;
    if (loaded[wanted + distance]) return wanted + distance;
  }
  return -1;
}
