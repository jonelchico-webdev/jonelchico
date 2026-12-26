type WindowInput = {
  scrollTop: number;
  viewportHeight: number;
  rowHeight: number;
  count: number;
  /** Extra rows kept above and below, so a fast scroll doesn't outrun the renderer. */
  overscan?: number;
};

/** The half-open range [first, last) of rows worth rendering for a scroll position. */
export function visibleRange({ scrollTop, viewportHeight, rowHeight, count, overscan = 6 }: WindowInput) {
  const maxScroll = Math.max(0, count * rowHeight - viewportHeight);
  const top = Math.min(Math.max(0, scrollTop), maxScroll);
  return {
    first: Math.max(0, Math.floor(top / rowHeight) - overscan),
    last: Math.min(count, Math.ceil((top + viewportHeight) / rowHeight) + overscan),
  };
}
