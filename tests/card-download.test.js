import assert from "node:assert/strict";
import { test } from "node:test";
import { checkCompliance } from "../src/compliance.js";

test("stale activity without download history does not create a violation or fine", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-12T12:00:00Z") });
  for (const date of ["2026-11-06", "2026-11-20", "2026-11-21"]) {
    const days = [{ date: new Date(date + "T00:00:00Z"), dist: 0, activities: [{ act: 0, time: 0 }] }];
    const violations = checkCompliance(days);
    assert.deepEqual(violations, [], date);
  }
});

test("an unrelated continuous driving violation and fine are retained", () => {
  const days = [{
    date: new Date("2026-11-06T00:00:00Z"), dist: 200,
    activities: [{ act: 3, time: 0 }, { act: 0, time: 300 }],
  }];
  const violation = checkCompliance(days).find(v => v.rule === "Continuous driving without break");
  assert.ok(violation);
  assert.equal(violation.estimatedFine, 132);
});
