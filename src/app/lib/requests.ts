/** Made-up API requests for the virtualised table. Seeded, so every visitor sees the same list. */
export type Requests = {
  count: number;
  path: string[];
  status: Uint16Array;
  /** Duration in ms, 1 to MAX_TOOK. */
  took: Uint16Array;
};

export const MAX_TOOK = 900;

const RESOURCES = [
  "GET /invoices",
  "GET /projects",
  "POST /invoices",
  "GET /customers",
  "PATCH /projects",
  "GET /reports",
  "POST /uploads",
  "GET /search",
  "DELETE /drafts",
  "GET /members",
];

function mulberry32(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateRequests(count: number, seed = 2026): Requests {
  const random = mulberry32(seed);
  const path = new Array<string>(count);
  const status = new Uint16Array(count);
  const took = new Uint16Array(count);

  for (let i = 0; i < count; i++) {
    const resource = RESOURCES[Math.floor(random() * RESOURCES.length)];
    path[i] = `${resource}/${10000 + Math.floor(random() * 90000)}`;
    const roll = random();
    status[i] = roll > 0.995 ? 500 : roll > 0.97 ? 404 : 200;
    // Most requests are quick and a few are slow, like the real thing.
    took[i] = 1 + Math.floor(random() ** 3.2 * MAX_TOOK);
  }
  return { count, path, status, took };
}

/** Row numbers matching the query, in their original order. */
export function filterRequests(data: Requests, query: string): Uint32Array {
  const needle = query.trim().toLowerCase();
  const matches = new Uint32Array(data.count);
  let n = 0;
  for (let i = 0; i < data.count; i++) {
    if (needle === "" || data.path[i].toLowerCase().includes(needle)) matches[n++] = i;
  }
  return matches.subarray(0, n);
}

/** Slowest first. Ties keep their original order. */
export function sortBySlowest(data: Requests, rows: Uint32Array): Uint32Array {
  return rows.slice().sort((a, b) => data.took[b] - data.took[a] || a - b);
}
