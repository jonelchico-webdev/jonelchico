"use client";

import { useEffect, useState } from "react";
import { site } from "../data/site";

export function CopyEmail() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const copy = () => {
    navigator.clipboard?.writeText(site.email).then(
      () => setCopied(true),
      () => {},
    );
  };

  return (
    <button type="button" className="btn btn-small noscript:hidden" onClick={copy}>
      <span aria-live="polite">{copied ? "Address copied" : "Copy address"}</span>
    </button>
  );
}
