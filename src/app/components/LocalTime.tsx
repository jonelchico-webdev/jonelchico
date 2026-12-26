"use client";

import { useEffect, useState } from "react";

const clock = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", hour: "numeric", minute: "2-digit" });

/** The time where Jonel is, so nobody has to work out the offset before writing. */
export function LocalTime() {
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setTime(clock.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 15_000);
    return () => window.clearInterval(timer);
  }, []);

  // Holds its place while unknown, so nothing below moves when the time arrives.
  return <span className={time ? "" : "invisible"}>It’s {time ?? "10:00 AM"} here.</span>;
}
