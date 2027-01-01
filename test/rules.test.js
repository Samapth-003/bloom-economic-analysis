import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { parseBatch } from "../shared/bloom-core.js";
import { record, series, shiftMonth, summarize } from "../src/index.js";

const v = (period, value, more = {}) => ({ uid: `${more.indicator ?? "x"}-${period}-${more.at ?? ""}`.replace(/[^\w-]/g, ""), country: "IN", at: "2026-12-14T16:00:00+05:30", source: { name: "Test" }, quality: "user", indicator: "CPI", unit: "index", period, value, ...more });
const load = (...rows) => parseBatch(record, rows);

test("figures are ordered by period, not by when they were published", () => {
  const [s] = summarize(load(v("2026-11", 110, { at: "2026-11-01T00:00:00Z" }), v("2026-10", 100)));
  assert.deepEqual([s.period, s.value, s.previousPeriod, s.change], ["2026-11", 110, "2026-10", 10]);
});
test("rates change in points and indices in percent", () => {
  const [a] = summarize(load(v("2025-11", 100), v("2026-11", 106.17)));
  assert.deepEqual([a.yearChange, a.yearChangeUnit], [6.17, "%"]);
  const [b] = summarize(load(v("2025-11", 4.3, { unit: "%" }), v("2026-11", 4, { unit: "%" })));
  assert.deepEqual([b.yearChange, b.yearChangeUnit], [-0.3, "pp"]);
});
test("different index bases stay apart", () => {
  const all = summarize(load(v("2025-11", 197, { base: "2012=100", uid: "a" }), v("2026-11", 110, { base: "2024=100", uid: "b" })));
  assert.equal(all.length, 2);
  assert.ok(all.every((s) => s.yearChange === null && s.change === null));
});
test("the latest revision is used and the old value is shown", () => {
  const [s] = series(load(v("2026-10", 6.1, { at: "2026-11-12T00:00:00Z" }), v("2026-10", 6.2, { at: "2026-12-12T00:00:00Z" })));
  assert.deepEqual([s.points.length, s.points[0].value, s.points[0].revisedFrom], [1, 6.2, 6.1]);
});
test("periods are checked", () => {
  assert.equal(shiftMonth("2026-01", -1), "2025-12");
  assert.equal(shiftMonth("2026-12", 1), "2027-01");
  assert.throws(() => load(v("2026-13", 1)));
  assert.throws(() => load(v("2026-10", 1, { frequency: "quarter" })), /last month/);
});
test("the bundled official index reproduces the published inflation rate", () => {
  const all = series(parseBatch(record, JSON.parse(readFileSync(new URL("../src/official.json", import.meta.url), "utf8"))));
  const of = (name) => all.find((s) => s.indicator === name).points;
  for (const [index, rate] of [["CPI", "Retail inflation"]]) {
    for (const p of of(rate)) assert.ok(Math.abs(of(index).find((x) => x.period === p.period).yearChange - p.value) <= 0.0151, p.period);
  }
  assert.equal(of("Policy rate").at(-1).value, 6);
  assert.ok(all.every((s) => s.points.every((p) => p.source.url && p.quality === "reported")));
});
