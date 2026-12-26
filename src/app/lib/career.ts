/** Months since year 0 for "2024-08". Months are whole units, which is as precise as a CV gets. */
export function monthIndex(value: string): number {
  const [year, month] = value.split("-").map(Number);
  return year * 12 + (month - 1);
}

export type Span = { start: string; end?: string };

/**
 * Places jobs on a shared axis running from the first start date to today.
 * A job covers the whole of its last month, so back-to-back jobs never show a gap.
 */
export function careerAxis(spans: Span[], today: Date) {
  const now = today.getUTCFullYear() * 12 + today.getUTCMonth() + 1;
  const from = Math.min(...spans.map((span) => monthIndex(span.start)));
  const total = now - from;
  const percent = (month: number) => ((month - from) / total) * 100;

  const years: { year: number; at: number }[] = [];
  for (let year = Math.ceil(from / 12); year * 12 < now; year++) {
    years.push({ year, at: percent(year * 12) });
  }

  return {
    years,
    place({ start, end }: Span) {
      const left = percent(monthIndex(start));
      const right = end ? percent(Math.min(monthIndex(end) + 1, now)) : 100;
      return { left, width: right - left };
    },
  };
}
