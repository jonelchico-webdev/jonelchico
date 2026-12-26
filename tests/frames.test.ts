import assert from "node:assert/strict";
import { test } from "node:test";
import { loadOrder, nearestLoaded, passOf } from "../src/app/lib/frames.ts";

test("every frame is loaded exactly once, coarsest pass first", () => {
  const order = loadOrder(40);
  assert.deepEqual(order.slice(0, 7), [0, 8, 16, 24, 32, 4, 12]);
  assert.deepEqual([...order].sort((a, b) => a - b), Array.from({ length: 40 }, (_, i) => i));
});

test("a frame's pass matches when it is loaded", () => {
  const passes = loadOrder(40).map(passOf);
  assert.deepEqual(passes, [...passes].sort((a, b) => a - b));
  assert.deepEqual([0, 4, 2, 7].map(passOf), [0, 1, 2, 3]);
});

test("the nearest arrived frame stands in for a missing one", () => {
  const loaded = [true, false, false, false, true];
  assert.equal(nearestLoaded(loaded, 1), 0);
  assert.equal(nearestLoaded(loaded, 3), 4);
  assert.equal(nearestLoaded(loaded, 4), 4);
  assert.equal(nearestLoaded([false, false], 1), -1);
});
