import assert from "node:assert/strict";
import { test } from "node:test";
import { buildTrace } from "../src/app/lib/trace.ts";

const navigation = { requestStart: 40, responseStart: 90, responseEnd: 105, encodedBodySize: 12000 };
const resource = (name: string, startTime: number, responseEnd: number, encodedBodySize = 1000) => ({
  name,
  startTime,
  responseEnd,
  encodedBodySize,
});
const row = (trace: ReturnType<typeof buildTrace>, id: string) => trace.rows.find((r) => r.id === id)!;

test("the network phases follow one another without gaps", () => {
  const trace = buildTrace({ navigation, resources: [], hydrated: 300 });
  assert.deepEqual([row(trace, "connect").start, row(trace, "connect").end], [0, 40]);
  assert.deepEqual([row(trace, "server").start, row(trace, "server").end], [40, 90]);
  assert.deepEqual([row(trace, "html").start, row(trace, "html").end], [90, 105]);
});

test("files of one kind are merged into one row", () => {
  const trace = buildTrace({
    navigation,
    resources: [
      resource("https://x.dev/a.js", 95, 140, 2000),
      resource("https://x.dev/b.js?v=1", 96, 180, 3000),
      resource("https://x.dev/site.css", 94, 120),
    ],
    hydrated: 250,
  });
  assert.deepEqual(row(trace, "scripts"), { id: "scripts", start: 95, end: 180, bytes: 5000, files: 2 });
  assert.equal(row(trace, "styles").files, 1);
  assert.deepEqual([row(trace, "hydrate").start, row(trace, "hydrate").end], [180, 250]);
});

test("downloads that finish after hydration don't count as part of the load", () => {
  const trace = buildTrace({
    navigation,
    resources: [resource("https://x.dev/a.js", 95, 140), resource("https://x.dev/later.js", 400, 900)],
    hydrated: 250,
  });
  assert.equal(row(trace, "scripts").end, 140);
  assert.equal(trace.end, 250);
});

test("a missing kind of file becomes an empty row, and no row ever runs backwards", () => {
  const trace = buildTrace({ navigation, resources: [], hydrated: 60, readable: 500 });
  assert.equal(row(trace, "font").files, 0);
  for (const { start, end } of trace.rows) assert.ok(end >= start);
  assert.equal(trace.end, 500);
});
