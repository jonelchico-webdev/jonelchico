import { type RefObject, useEffect, useState } from "react";

/** Turns true once the element comes within `margin` of the screen, and stays true. */
export function useNearViewport(ref: RefObject<Element | null>, margin = "500px"): boolean {
  const [near, setNear] = useState(false);

  useEffect(() => {
    if (near || !ref.current) return;
    // A busy browser can report several changes in one call, so check them all.
    const observer = new IntersectionObserver(
      (entries) => entries.some((entry) => entry.isIntersecting) && setNear(true),
      { rootMargin: margin },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [near, ref, margin]);

  return near;
}
