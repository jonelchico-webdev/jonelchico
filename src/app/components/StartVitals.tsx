"use client";

import { useEffect } from "react";
import { startVitals } from "../lib/vitals";

/** Starts measuring on whichever page someone lands on, so the home page can report on it even later. */
export function StartVitals() {
  useEffect(startVitals, []);
  return null;
}
