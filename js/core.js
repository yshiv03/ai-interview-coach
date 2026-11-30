// Pure app logic with no DOM access, so it can be unit tested in Node.
(function (root) {
  const DAY = 86400000;

  const ROUND_FOCUS = {
    technical: "Data structures, complexity, explaining tradeoffs out loud.",
    data: "Statistics, experiments and SQL-style reasoning, out loud.",
    ml: "ML fundamentals: overfitting, metrics, training and evaluation.",
    product: "Product sense: users, problems, prioritization and metrics.",
    behavioral: "STAR stories with clear, measurable results."
  };

  // Whole days from `now` (midnight) to the interview date (9am), e.g. tomorrow = 1.
  function daysUntil(isoDate, now = new Date()) {
    if (!isoDate) return null;
    const t = new Date(isoDate + "T09:00:00");
    const n = new Date(now); n.setHours(0, 0, 0, 0);
    return Math.round((t - n) / DAY);
  }

  // Day-by-day plan: ~10% learning the process, one block per round in order, ~15% full mocks at the end.
  // Every day from 1 to n is covered exactly once.
  function buildPlan({ n, rounds, company, generic, tech }) {
    const learn = Math.max(1, Math.round(n * 0.1)), mock = Math.max(1, Math.round(n * 0.15));
    const per = Math.max(1, Math.floor((n - learn - mock) / rounds.length));
    const items = [{ from: 1, to: Math.min(n, learn), title: "Learn the process",
      sub: (generic ? "Map the " : "Map " + company + "'s ") + rounds.length + " rounds and what each one tests.", r: null }];
    let day = learn + 1;
    rounds.forEach((r, i) => {
      const to = Math.min(n, i === rounds.length - 1 ? n - mock : day + per - 1);
      if (day <= n) items.push({ from: day, to: Math.max(day, to), title: r.type,
        sub: r.kind === "technical" ? ROUND_FOCUS[tech] : ROUND_FOCUS.behavioral, r });
      day = Math.max(day, to) + 1;
    });
    if (day <= n) items.push({ from: day, to: n, title: "Full mock rounds",
      sub: "Mixed timed practice, then retry your weakest criteria.", r: { type: "Mixed mock round", kind: "technical" } });
    return items;
  }

  function clamp4(x) { x = Math.round(Number(x)); return isFinite(x) ? Math.max(0, Math.min(4, x)) : 0; }

  // "Correctness first": an answer is ready only if every criterion is at least 3/4,
  // so a polished but wrong answer can never pass. This rule lives in code, not in the AI.
  function isReady(correctness, clarity, reasoning) {
    return clamp4(correctness) >= 3 && clamp4(clarity) >= 3 && clamp4(reasoning) >= 3;
  }

  // Consecutive practice days ending today (or yesterday, if today isn't done yet).
  function streakCount(doneDates, todayIso) {
    const set = new Set(doneDates || []);
    const d = new Date(todayIso + "T12:00:00Z");
    if (!set.has(todayIso)) d.setUTCDate(d.getUTCDate() - 1);
    let c = 0;
    while (set.has(d.toISOString().slice(0, 10))) { c++; d.setUTCDate(d.getUTCDate() - 1); }
    return c;
  }

  const Core = { daysUntil, buildPlan, clamp4, isReady, streakCount, ROUND_FOCUS };
  if (typeof module !== "undefined" && module.exports) module.exports = Core;
  else root.Core = Core;
})(typeof window !== "undefined" ? window : globalThis);
