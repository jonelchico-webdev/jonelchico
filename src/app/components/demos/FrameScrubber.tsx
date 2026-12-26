"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { loadOrder, nearestLoaded, passOf } from "../../lib/frames";
import { useNearViewport } from "../../lib/use-near-viewport";

const COUNT = 40;
const ORDER = loadOrder(COUNT);
const AT_ONCE = 6;
const SLOW_MS = 160;

const url = (index: number) => `/b1t1-frames/${String(index).padStart(2, "0")}.avif`;
const none = () => new Array<boolean>(COUNT).fill(false);

/** Earlier passes are yellower, later ones redder. */
const PASS_COLORS = ["var(--t1)", "var(--t3)", "var(--t5)", "var(--t7)"];

function segmentColor(index: number, arrived: boolean, shown: number): string {
  if (index === shown) return "var(--ink)";
  return arrived ? PASS_COLORS[passOf(index)] : "var(--track)";
}

function loadImage(index: number): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const image = document.createElement("img");
    image.onload = () => resolve(image);
    image.onerror = () => resolve(null);
    image.src = url(index);
  });
}

/** The B1T1 hero's loading trick on a small scale: drag through photos that are still arriving. */
export function FrameScrubber() {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const images = useRef<(HTMLImageElement | null)[]>([]);
  const cancel = useRef(() => {});
  // The photos come to 420 KB, so they wait until the demo is actually on screen.
  const visible = useNearViewport(root, "0px");
  const [loaded, setLoaded] = useState(none);
  const [wanted, setWanted] = useState(0);

  const load = useCallback((slowly: boolean) => {
    cancel.current();
    let cancelled = false;
    cancel.current = () => {
      cancelled = true;
    };
    images.current = [];
    setLoaded(none());
    const queue = [...ORDER];
    const worker = async () => {
      for (let index = queue.shift(); index !== undefined; index = queue.shift()) {
        const image = await loadImage(index);
        if (slowly) await new Promise((resolve) => setTimeout(resolve, SLOW_MS));
        if (cancelled) return;
        if (image) {
          images.current[index] = image;
          setLoaded((before) => before.map((was, i) => was || i === index));
        }
      }
    };
    // One at a time when slowed down, so the order is easy to follow.
    for (let i = 0; i < (slowly ? 1 : AT_ONCE); i++) worker();
  }, []);

  useEffect(() => {
    if (visible) load(false);
    return () => cancel.current();
  }, [visible, load]);

  const shown = nearestLoaded(loaded, wanted);

  useEffect(() => {
    const image = images.current[shown];
    const context = canvas.current?.getContext("2d");
    if (image && context) context.drawImage(image, 0, 0, context.canvas.width, context.canvas.height);
  }, [shown]);

  const arrived = loaded.filter(Boolean).length;
  let status = arrived === COUNT ? `All ${COUNT} photos are here.` : `${arrived} of ${COUNT} photos are here.`;
  if (shown === wanted) status += ` You’re on photo ${wanted + 1}.`;
  else if (shown >= 0) status += ` Photo ${wanted + 1} isn’t yet, so you’re seeing ${shown + 1}.`;

  return (
    <div ref={root} className="panel grid overflow-clip md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <div className="relative aspect-square min-h-full w-full bg-[#260e37]">
        {/* eslint-disable-next-line @next/next/no-img-element -- already small, so there's nothing for Next to resize. */}
        <img src={url(0)} alt="" loading="lazy" decoding="async" className="absolute inset-0 size-full object-cover" />
        <canvas
          ref={canvas}
          width={480}
          height={482}
          role="img"
          aria-label="A shawarma wrap that unrolls and separates into its layers as you drag"
          className="absolute inset-0 size-full object-cover"
        />
      </div>
      <div className="flex flex-col justify-center p-4 sm:p-6 lg:p-10">
        <h2 className="heading">Unwrap it before it’s finished loading</h2>
        <p className="mt-3 max-w-[52ch] text-soft">
          Every 8th photo loads first (yellow), then every 4th, every 2nd and the rest (red). Dragging works after
          the first pass: until a photo arrives, the nearest one that has stands in for it.
        </p>

        <noscript>
          <p className="mt-3">Dragging needs JavaScript.</p>
        </noscript>
        <div className="relative mt-8 h-12 noscript:hidden">
          <div aria-hidden="true" className="absolute inset-0 flex gap-px forced-color-adjust-none">
            {loaded.map((has, index) => (
              <span key={index} className="flex-1" style={{ background: segmentColor(index, has, shown) }} />
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={COUNT - 1}
            value={wanted}
            aria-label="Unwrap"
            aria-valuetext={`Photo ${wanted + 1} of ${COUNT}`}
            onChange={(event) => setWanted(Number(event.target.value))}
            data-arrived={shown === wanted}
            className="scrubber absolute inset-0 size-full"
          />
        </div>
        <p className="mt-3 min-h-[3.2em] text-[0.9375rem] tabular-nums sm:min-h-[1.6em] noscript:hidden">{status}</p>
        <button
          type="button"
          className="btn btn-small mt-3 self-start noscript:hidden"
          onClick={() => load(true)}
          disabled={!visible}
        >
          Load them again, slowly
        </button>
      </div>
    </div>
  );
}
