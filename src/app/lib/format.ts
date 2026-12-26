/** Keeps a number and its unit on the same line. */
const NBSP = "\u00a0";

/** 3.2 ms, 214 ms, 1.24 s */
export function formatMs(ms: number): string {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}${NBSP}s`;
  if (ms > 0 && ms < 9.95) return `${ms.toFixed(1)}${NBSP}ms`;
  return `${Math.round(ms)}${NBSP}ms`;
}

export function formatKb(bytes: number): string {
  const kb = bytes / 1000;
  return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)}${NBSP}kB`;
}

/** Elapsed time as m:ss. */
export function formatClock(ms: number): string {
  const seconds = Math.max(0, Math.floor(ms / 1000));
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Fixed locale, so the server and the browser always render the same text. */
export const formatCount = (n: number): string => n.toLocaleString("en-US");
