/*
| Pure tests for repayment schedules, lender splits and the credit score.
| No database needed.
*/
import { describe, test } from "node:test";
import assert from "node:assert/strict";

import { buildSchedule, dueDatesFor, splitByShare, totalRepayableFor } from "../services/repayments.js";
import { bandFor, scoreFrom } from "../services/creditScore.js";

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

describe("harvest-timed schedules", () => {
  const start = new Date(2026, 0, 15); // 15 Jan 2026

  test("monthly plan has one installment a month", () => {
    const dates = dueDatesFor({ durationMonths: 3 }, start);
    assert.deepEqual(dates.map(ymd), ["2026-02-15", "2026-03-15", "2026-04-15"]);
  });

  test("harvest plan pays at the end of each harvest month in the term", () => {
    const dates = dueDatesFor({ durationMonths: 24, repaymentPlan: "harvest", harvestMonths: [3, 10] }, start);
    assert.deepEqual(dates.map(ymd), ["2026-03-31", "2026-10-31", "2027-03-31", "2027-10-31"]);
  });

  test("a harvest in the funding month itself waits for next year", () => {
    const dates = dueDatesFor({ durationMonths: 12, repaymentPlan: "harvest", harvestMonths: [1] }, start);
    assert.deepEqual(dates.map(ymd), ["2027-01-31"]);
  });

  test("no harvest in the term falls back to one payment at the end", () => {
    const dates = dueDatesFor({ durationMonths: 2, repaymentPlan: "harvest", harvestMonths: [11] }, start);
    assert.deepEqual(dates.map(ymd), ["2026-03-15"]);
  });

  test("harvest installments add up to the full amount owed", () => {
    const loan = { _id: "x", amount: 200000, interestRate: 12, durationMonths: 24, repaymentPlan: "harvest", harvestMonths: [3, 10] };
    const schedule = buildSchedule(loan, start);
    assert.equal(schedule.length, 4);
    assert.equal(schedule.reduce((s, p) => s + p.amount, 0), totalRepayableFor(loan));
    assert.deepEqual(schedule.map((p) => p.installmentNumber), [1, 2, 3, 4]);
  });
});

describe("splitting a repayment between lenders", () => {
  test("shares follow what each lender put in, to the rupee", () => {
    const parts = splitByShare(10601, [{ amount: 80000 }, { amount: 120000 }]);
    assert.deepEqual(parts.map((p) => p.amount), [4240, 6361]);
    assert.equal(parts.reduce((s, p) => s + p.amount, 0), 10601);
  });

  test("a single lender gets everything", () => {
    assert.deepEqual(splitByShare(2120, [{ amount: 12000 }]).map((p) => p.amount), [2120]);
  });

  test("many uneven lenders never lose or invent a rupee", () => {
    const lenders = [{ amount: 1000 }, { amount: 3333 }, { amount: 7 }, { amount: 5660 }];
    for (const amount of [1, 99, 1234, 999999]) {
      const parts = splitByShare(amount, lenders);
      assert.equal(parts.reduce((s, p) => s + p.amount, 0), amount);
      assert.ok(parts.every((p) => p.amount >= 0));
    }
  });
});

describe("farm credit score", () => {
  const now = new Date(2026, 5, 1);
  const verified = {
    kycStatus: "Verified",
    createdAt: new Date(2025, 5, 1),
    farmDetails: { farmName: "Green Acres", farmType: "Wheat", farmSize: 5, location: { state: "Punjab" } }
  };
  const paidOnTime = (n) =>
    Array.from({ length: n }, (_, i) => ({ status: "Paid", dueDate: new Date(2026, i, 10), paidAt: new Date(2026, i, 9) }));

  test("stays between 300 and 900 and explains every point", () => {
    const s = scoreFrom(verified, [], [], now);
    assert.ok(s.score >= 300 && s.score <= 900);
    assert.equal(s.factors.length, 6);
    assert.equal(s.score, 300 + s.factors.reduce((t, f) => t + f.points, 0));
    s.factors.forEach((f) => assert.ok(f.points >= 0 && f.points <= f.max, f.key));
  });

  test("a perfect record reaches the top band", () => {
    const loans = [{ status: "Completed" }, { status: "Completed" }];
    const s = scoreFrom(verified, loans, paidOnTime(12), now);
    assert.equal(s.score, 900);
    assert.equal(s.band, "Excellent");
  });

  test("late and overdue installments lower the score", () => {
    const clean = scoreFrom(verified, [{ status: "Active" }], paidOnTime(4), now).score;
    const late = scoreFrom(
      verified,
      [{ status: "Active" }],
      [...paidOnTime(3), { status: "Paid", dueDate: new Date(2026, 3, 1), paidAt: new Date(2026, 3, 20) }],
      now
    ).score;
    const overdue = scoreFrom(verified, [{ status: "Active" }], [...paidOnTime(4), { status: "Overdue", dueDate: new Date(2026, 4, 1) }], now).score;
    assert.ok(late < clean, `${late} < ${clean}`);
    assert.ok(overdue < clean, `${overdue} < ${clean}`);
  });

  test("an unverified newcomer starts low", () => {
    const s = scoreFrom({ kycStatus: "Not Submitted", createdAt: now }, [], [], now);
    assert.equal(s.band, "Building");
  });

  test("bands", () => {
    assert.equal(bandFor(900), "Excellent");
    assert.equal(bandFor(700), "Good");
    assert.equal(bandFor(600), "Fair");
    assert.equal(bandFor(420), "Building");
  });
});
