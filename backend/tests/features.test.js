/*
|--------------------------------------------------------------------------
| API TESTS: shared funding, harvest-timed repayments, farm credit score
|--------------------------------------------------------------------------
*/
import { after, before, describe, test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import session from "express-session";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import { createApp } from "../app.js";
import { KYC_UPLOAD_DIR } from "../config/paths.js";
import User from "../models/User.js";
import Loan from "../models/Loan.js";
import Payment from "../models/Payment.js";
import Wallet from "../models/Wallet.js";
import Farmer from "../models/Farmer.js";
import Investment from "../models/Investment.js";
import Transaction from "../models/Transaction.js";

let mongo;
let app;
let admin;
const uploadedFiles = new Set();
const PDF = Buffer.from("%PDF-1.4\n% test document\n%%EOF\n");

const loginAs = async (username) => {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/login").send({ username, password: "secret123" });
  assert.equal(res.status, 200, res.body.message);
  return agent;
};

const register = (username, role, fullName) =>
  request(app)
    .post("/api/auth/register")
    .send({ username, role, fullName, password: "secret123", email: `${username}@test.in`, phone: "9000000000" });

const balanceOf = async (username) => {
  const user = await User.findOne({ username });
  return (await Wallet.findOne({ userId: user._id }))?.balance ?? 0;
};

/** A KYC-verified farmer, logged in. */
const verifiedFarmer = async (username, fullName) => {
  assert.equal((await register(username, "Farmer", fullName)).status, 201);
  const agent = await loginAs(username);
  for (const documentType of ["ID Proof", "Farm Ownership"]) {
    const res = await agent
      .post("/api/kyc/upload")
      .field("documentType", documentType)
      .attach("document", PDF, { filename: "doc.pdf", contentType: "application/pdf" });
    assert.equal(res.status, 201, res.body.message);
  }
  const farmer = await Farmer.findOne({ fullName });
  farmer.kycDocuments.forEach((d) => d.storedName && uploadedFiles.add(d.storedName));
  assert.equal((await admin.patch(`/api/kyc/${farmer._id}/verify`)).status, 200);
  return agent;
};

/** A lender with money in their wallet, logged in. */
const fundedLender = async (username, fullName, deposit) => {
  assert.equal((await register(username, "Lender", fullName)).status, 201);
  const agent = await loginAs(username);
  assert.equal((await agent.post("/api/wallet/deposit").send({ amount: deposit })).status, 200);
  return agent;
};

/** Apply and approve; returns the loan id. */
const approvedLoan = async (farmer, body) => {
  const res = await farmer.post("/api/loans").send(body);
  assert.equal(res.status, 201, res.body.message);
  assert.equal((await admin.patch(`/api/loans/${res.body.loan._id}/approve`)).status, 200);
  return res.body.loan._id;
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp({
    sessionSecret: "test-secret",
    sessionStore: new session.MemoryStore(),
    clientOrigin: "http://localhost:5173"
  });
  await User.create({
    username: "admin",
    email: "admin@test.in",
    password: await bcrypt.hash("secret123", 10),
    role: "Admin"
  });
  admin = await loginAs("admin");
});

after(async () => {
  for (const name of uploadedFiles) fs.rmSync(path.join(KYC_UPLOAD_DIR, name), { force: true });
  await mongoose.disconnect();
  await mongo?.stop();
});

describe("several lenders fund one loan", () => {
  let farmer;
  let asha;
  let bala;
  let loanId;

  test("setup: a ₹20,000 loan over 4 months", async () => {
    farmer = await verifiedFarmer("gopal", "Gopal Das");
    asha = await fundedLender("asha", "Asha Lender", 50000);
    bala = await fundedLender("bala", "Bala Lender", 50000);
    loanId = await approvedLoan(farmer, { purpose: "Seeds", amount: 20000, durationMonths: 4 });
  });

  test("shares below the minimum, above what's left, or not whole rupees are refused", async () => {
    assert.equal((await asha.post(`/api/loans/${loanId}/fund`).send({ amount: 500 })).status, 400);
    assert.equal((await asha.post(`/api/loans/${loanId}/fund`).send({ amount: 25000 })).status, 409);
    assert.equal((await asha.post(`/api/loans/${loanId}/fund`).send({ amount: 1500.5 })).status, 400);
    assert.equal(await balanceOf("asha"), 50000);
  });

  test("a partial share holds the money but doesn't pay the farmer yet", async () => {
    const res = await asha.post(`/api/loans/${loanId}/fund`).send({ amount: 8000 });
    assert.equal(res.status, 200, res.body.message);
    assert.equal(res.body.activated, false);
    assert.equal(await balanceOf("asha"), 42000);
    assert.equal(await balanceOf("gopal"), 0);

    const loan = await Loan.findById(loanId);
    assert.equal(loan.status, "Approved");
    assert.equal(loan.fundedAmount, 8000);
    assert.equal(loan.lenderCount, 1);
    assert.equal(await Payment.countDocuments({ loanId }), 0);

    const available = await bala.get("/api/loans/available");
    const listed = available.body.loans.find((l) => l._id === loanId);
    assert.equal(listed.fundedAmount, 8000);
    assert.ok(listed.creditScore.score >= 300);
  });

  test("the same lender can top up their share", async () => {
    const res = await asha.post(`/api/loans/${loanId}/fund`).send({ amount: 2000 });
    assert.equal(res.status, 200, res.body.message);
    const loan = await Loan.findById(loanId);
    assert.equal(loan.fundedAmount, 10000);
    assert.equal(loan.lenderCount, 1);
    assert.equal((await Investment.findOne({ loanId })).amount, 10000);
  });

  test("parallel shares can never over-fund a loan", async () => {
    const results = await Promise.all([
      bala.post(`/api/loans/${loanId}/fund`).send({ amount: 10000 }),
      bala.post(`/api/loans/${loanId}/fund`).send({ amount: 10000 })
    ]);
    assert.equal(results.filter((r) => r.status === 200).length, 1);
    assert.equal(await balanceOf("bala"), 40000);

    const loan = await Loan.findById(loanId);
    assert.equal(loan.fundedAmount, 20000);
    assert.equal(loan.lenderCount, 2);
  });

  test("filling the loan pays the farmer once and starts the schedule", async () => {
    const loan = await Loan.findById(loanId);
    assert.equal(loan.status, "Active");
    assert.equal(await balanceOf("gopal"), 20000);
    assert.equal(await Transaction.countDocuments({ loanId, type: "Disbursement" }), 1);
    assert.equal(await Payment.countDocuments({ loanId }), 4);
    const shares = await Investment.find({ loanId });
    assert.ok(shares.every((s) => s.status === "Active"));
    assert.equal((await asha.post(`/api/loans/${loanId}/fund`).send({ amount: 1000 })).status, 409);
  });

  test("each repayment is split by share", async () => {
    // 20,000 + 12% × 4/12 = 20,800 → 4 × 5,200; each lender holds half
    const res = await farmer.post(`/api/loans/${loanId}/repay`);
    assert.equal(res.status, 200, res.body.message);
    assert.equal(await balanceOf("asha"), 40000 + 2600);
    assert.equal(await balanceOf("bala"), 40000 + 2600);

    const mine = await asha.get("/api/loans/my-investments");
    const inv = mine.body.loans.find((l) => l._id === loanId);
    assert.equal(inv.myShare, 10000);
    assert.equal(inv.mySharePercent, 50);
    assert.equal(inv.amountRepaid, 2600);
    assert.equal(mine.body.summary.totalInvested, 10000);
  });

  test("when the loan is repaid every lender gets principal plus interest", async () => {
    await farmer.post("/api/wallet/deposit").send({ amount: 800 });
    for (let i = 0; i < 3; i++) {
      assert.equal((await farmer.post(`/api/loans/${loanId}/repay`)).status, 200);
    }
    assert.equal((await Loan.findById(loanId)).status, "Completed");
    assert.equal(await balanceOf("asha"), 40000 + 10400);
    assert.equal(await balanceOf("bala"), 40000 + 10400);
    const shares = await Investment.find({ loanId });
    assert.ok(shares.every((s) => s.status === "Completed" && s.repaid === 10400));
  });

  test("rejecting a part-funded loan refunds every lender", async () => {
    const second = await approvedLoan(farmer, { purpose: "Tools", amount: 30000, durationMonths: 6 });
    assert.equal((await asha.post(`/api/loans/${second}/fund`).send({ amount: 5000 })).status, 200);
    assert.equal((await bala.post(`/api/loans/${second}/fund`).send({ amount: 7000 })).status, 200);
    const before = { asha: await balanceOf("asha"), bala: await balanceOf("bala") };

    const res = await admin.patch(`/api/loans/${second}/reject`).send({ reason: "Farmer withdrew the request" });
    assert.equal(res.status, 200, res.body.message);
    assert.match(res.body.message, /2 lenders refunded/);
    assert.equal(await balanceOf("asha"), before.asha + 5000);
    assert.equal(await balanceOf("bala"), before.bala + 7000);
    assert.equal(await Transaction.countDocuments({ loanId: second, type: "Refund" }), 2);
    assert.equal((await Loan.findById(second)).fundedAmount, 0);
  });
});

describe("repayments timed to harvest", () => {
  let farmer;
  let lender;

  test("setup", async () => {
    farmer = await verifiedFarmer("harvest", "Harsh Vardhan");
    lender = await fundedLender("hari", "Hari Lender", 100000);
  });

  test("the plan needs at least one valid harvest month", async () => {
    const base = { purpose: "Seeds", amount: 10000, durationMonths: 12, repaymentPlan: "harvest" };
    assert.equal((await farmer.post("/api/loans").send({ ...base, harvestMonths: [] })).status, 400);
    assert.equal((await farmer.post("/api/loans").send({ ...base, harvestMonths: [13] })).status, 400);
  });

  test("a harvest that can't fall within the term is refused", async () => {
    const nextMonth = new Date();
    nextMonth.setDate(1);
    nextMonth.setMonth(nextMonth.getMonth() + 3);
    const res = await farmer.post("/api/loans").send({
      purpose: "Seeds",
      amount: 10000,
      durationMonths: 2,
      repaymentPlan: "harvest",
      harvestMonths: [nextMonth.getMonth() + 1]
    });
    assert.equal(res.status, 400);
    assert.match(res.body.message, /Choose a longer term/);
  });

  test("funding creates installments only in the harvest months", async () => {
    const loanId = await approvedLoan(farmer, {
      purpose: "Polyhouse",
      amount: 60000,
      durationMonths: 24,
      repaymentPlan: "harvest",
      harvestMonths: [4, 11]
    });
    const loan = await Loan.findById(loanId);
    assert.equal(loan.repaymentPlan, "harvest");
    assert.deepEqual([...loan.harvestMonths], [4, 11]);

    assert.equal((await lender.post(`/api/loans/${loanId}/fund`)).status, 200);
    const schedule = await Payment.find({ loanId }).sort({ installmentNumber: 1 });
    assert.ok(schedule.length >= 3 && schedule.length <= 4, `got ${schedule.length}`);
    assert.ok(schedule.every((p) => [4, 11].includes(p.dueDate.getMonth() + 1)));
    assert.equal(schedule.reduce((s, p) => s + p.amount, 0), 60000 + 14400); // 12% × 2 years
  });
});

describe("farm credit score", () => {
  test("a farmer can see their score and what makes it up", async () => {
    const farmer = await loginAs("gopal");
    const res = await farmer.get("/api/farmers/me/credit-score");
    assert.equal(res.status, 200, res.body.message);
    const { score, band, factors } = res.body.creditScore;
    assert.ok(score >= 300 && score <= 900);
    assert.ok(["Excellent", "Good", "Fair", "Building"].includes(band));
    assert.equal(factors.find((f) => f.key === "kyc").points, 100);
    assert.equal(factors.find((f) => f.key === "completed").points, 50); // one loan repaid
    assert.match(factors.find((f) => f.key === "repayment").detail, /4 of 4 paid on time/);
  });

  test("an overdue installment lowers the score", async () => {
    const farmer = await loginAs("harvest");
    const before = (await farmer.get("/api/farmers/me/credit-score")).body.creditScore.score;
    const loan = await Loan.findOne({ purpose: "Polyhouse" });
    await Payment.updateOne({ loanId: loan._id, installmentNumber: 1 }, { $set: { dueDate: new Date(Date.now() - 5 * 864e5) } });
    const after = (await farmer.get("/api/farmers/me/credit-score")).body.creditScore.score;
    assert.ok(after < before, `${after} < ${before}`);
  });

  test("lenders and admins see the same score", async () => {
    const res = await admin.get("/api/loans?status=all");
    assert.ok(res.body.loans.every((l) => l.creditScore && l.creditScore.score >= 300));
  });
});
