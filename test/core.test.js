const test = require("node:test");
const assert = require("node:assert");
const Core = require("../js/core.js");

// Load the company data the same way the browser does.
global.window = {};
require("../js/data.js");
const { COMPANIES } = global.window;

test("daysUntil counts whole days to the interview", () => {
  const now = new Date("2026-12-01T15:00:00");
  assert.strictEqual(Core.daysUntil("2026-12-02", now), 1);
  assert.strictEqual(Core.daysUntil("2026-12-22", now), 21);
  assert.strictEqual(Core.daysUntil("2026-12-01", now), 0);
  assert.strictEqual(Core.daysUntil("", now), null);
});

test("every plan covers each day exactly once, for every company and length", () => {
  for (const [name, c] of Object.entries(COMPANIES)) {
    for (let n = 1; n <= 60; n++) {
      const plan = Core.buildPlan({ n, rounds: c.rounds, company: name, generic: !!c.generic, tech: "technical" });
      const seen = [];
      for (const it of plan) {
        assert.ok(it.from <= it.to, `${name} n=${n}: ${it.title} has from > to`);
        for (let d = it.from; d <= it.to; d++) seen.push(d);
      }
      assert.deepStrictEqual(seen, Array.from({ length: n }, (_, i) => i + 1), `${name} n=${n}: days not covered exactly once`);
    }
  }
});

test("a plan with enough days includes every round in order, then full mocks", () => {
  const rounds = COMPANIES.IBM.rounds;
  const plan = Core.buildPlan({ n: 21, rounds, company: "IBM", generic: false, tech: "technical" });
  assert.strictEqual(plan[0].title, "Learn the process");
  assert.deepStrictEqual(plan.slice(1, 1 + rounds.length).map(p => p.title), rounds.map(r => r.type));
  assert.strictEqual(plan[plan.length - 1].title, "Full mock rounds");
});

test("round focus text matches the role", () => {
  const rounds = [{ type: "Tech", kind: "technical" }, { type: "Beh", kind: "behavioral" }];
  const plan = Core.buildPlan({ n: 14, rounds, company: "X", generic: false, tech: "product" });
  assert.strictEqual(plan[1].sub, Core.ROUND_FOCUS.product);
  assert.strictEqual(plan[2].sub, Core.ROUND_FOCUS.behavioral);
});

test("correctness first: a polished but wrong answer is never ready", () => {
  assert.strictEqual(Core.isReady(2, 4, 4), false);
  assert.strictEqual(Core.isReady(4, 2, 4), false);
  assert.strictEqual(Core.isReady(3, 3, 3), true);
  assert.strictEqual(Core.isReady("4", "4", "4"), true);
  assert.strictEqual(Core.isReady(undefined, 4, 4), false);
});

test("clamp4 keeps scores between 0 and 4", () => {
  assert.strictEqual(Core.clamp4(7), 4);
  assert.strictEqual(Core.clamp4(-1), 0);
  assert.strictEqual(Core.clamp4("3"), 3);
  assert.strictEqual(Core.clamp4("abc"), 0);
});

test("streak counts consecutive days ending today or yesterday", () => {
  assert.strictEqual(Core.streakCount(["2026-12-01", "2026-12-02", "2026-12-03"], "2026-12-03"), 3);
  assert.strictEqual(Core.streakCount(["2026-12-01", "2026-12-02"], "2026-12-03"), 2);
  assert.strictEqual(Core.streakCount(["2026-12-01", "2026-12-03"], "2026-12-03"), 1);
  assert.strictEqual(Core.streakCount([], "2026-12-03"), 0);
  assert.strictEqual(Core.streakCount(["2026-11-30", "2026-12-01"], "2026-12-01"), 2);
});
