import assert from "node:assert/strict";
import { test } from "node:test";
import { careerAxis } from "../src/app/lib/career.ts";
import { formatClock, formatKb, formatMs } from "../src/app/lib/format.ts";

const jobs = [{ start: "2022-01" }, { start: "2020-01", end: "2021-12" }];

test("jobs sit on one axis from the first start date to today", () => {
  const axis = careerAxis(jobs, new Date("2023-12-15"));
  assert.deepEqual(axis.place(jobs[1]), { left: 0, width: 50 });
  assert.deepEqual(axis.place(jobs[0]), { left: 50, width: 50 });
  assert.deepEqual(axis.years.map((y) => y.year), [2020, 2021, 2022, 2023]);
});

test("a job never runs past today", () => {
  const { left, width } = careerAxis(jobs, new Date("2021-06-15")).place(jobs[1]);
  assert.equal(left + width, 100);
});

test("times and sizes read naturally", () => {
  const plain = (text: string) => text.replace("\u00a0", " ");
  assert.deepEqual([0, 3.24, 9.97, 214.4, 1240].map(formatMs).map(plain), ["0 ms", "3.2 ms", "10 ms", "214 ms", "1.24 s"]);
  assert.deepEqual([4210, 93348].map(formatKb).map(plain), ["4.2 kB", "93 kB"]);
  assert.deepEqual([0, 61_900, 605_000].map(formatClock), ["0:00", "1:01", "10:05"]);
});
