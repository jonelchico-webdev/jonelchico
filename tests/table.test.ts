import assert from "node:assert/strict";
import { test } from "node:test";
import { MAX_TOOK, filterRequests, generateRequests, sortBySlowest } from "../src/app/lib/requests.ts";
import { visibleRange } from "../src/app/lib/virtual.ts";

const base = { viewportHeight: 360, rowHeight: 36, count: 100_000, overscan: 5 };

test("only the rows near the viewport are rendered", () => {
  assert.deepEqual(visibleRange({ ...base, scrollTop: 0 }), { first: 0, last: 15 });
  assert.deepEqual(visibleRange({ ...base, scrollTop: 3600 }), { first: 95, last: 115 });
});

test("overscrolling either way never asks for rows that don't exist", () => {
  assert.equal(visibleRange({ ...base, scrollTop: -200 }).first, 0);
  assert.deepEqual(visibleRange({ ...base, scrollTop: 9e9 }), { first: 99_985, last: 100_000 });
});

test("a list shorter than the viewport renders in full, and an empty one renders nothing", () => {
  assert.deepEqual(visibleRange({ ...base, count: 3, scrollTop: 50 }), { first: 0, last: 3 });
  assert.deepEqual(visibleRange({ ...base, count: 0, scrollTop: 0 }), { first: 0, last: 0 });
});

test("the sample data is the same every time", () => {
  const a = generateRequests(500);
  const b = generateRequests(500);
  assert.deepEqual(a.path, b.path);
  assert.deepEqual(a.took, b.took);
  assert.ok(a.took.every((ms) => ms >= 1 && ms <= MAX_TOOK));
});

test("filtering ignores case and keeps order", () => {
  const data = generateRequests(2000);
  const rows = filterRequests(data, "  Post /INVOICES ");
  assert.ok(rows.length > 0 && rows.length < data.count);
  assert.ok([...rows].every((i) => data.path[i].startsWith("POST /invoices")));
  assert.ok([...rows].every((row, i) => i === 0 || rows[i - 1] < row));
  assert.equal(filterRequests(data, "").length, data.count);
  assert.equal(filterRequests(data, "nothing like this").length, 0);
});

test("slowest first, without disturbing the rows it was given", () => {
  const data = generateRequests(2000);
  const rows = filterRequests(data, "");
  const sorted = sortBySlowest(data, rows);
  assert.ok([...sorted].every((row, i) => i === 0 || data.took[sorted[i - 1]] >= data.took[row]));
  assert.equal(rows[0], 0);
});
