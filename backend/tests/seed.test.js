/*
|--------------------------------------------------------------------------
| SEED + DEMO: the demo data loads and the demo walkthrough works on it
|--------------------------------------------------------------------------
*/
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { fileURLToPath } from "node:url";

import mongoose from "mongoose";
import session from "express-session";
import request from "supertest";
import { MongoMemoryServer } from "mongodb-memory-server";

import { createApp } from "../app.js";
import { refreshOverdue } from "../services/repayments.js";
import Loan from "../models/Loan.js";
import Payment from "../models/Payment.js";

const run = promisify(execFile);
const SEED = fileURLToPath(new URL("../seed.js", import.meta.url));

let mongo;
let app;

const seed = (...args) =>
  run(process.execPath, [SEED, ...args], { env: { ...process.env, MONGO_URI: mongo.getUri("farmfi") } });

const loginAs = async (username) => {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/login").send({ username, password: "demo1234" });
  assert.equal(res.status, 200, res.body.message);
  return agent;
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  await seed();
  await mongoose.connect(mongo.getUri("farmfi"));
  await refreshOverdue();
  app = createApp({
    sessionSecret: "test-secret",
    sessionStore: new session.MemoryStore(),
    clientOrigin: "http://localhost:5173"
  });
});

after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

test("seed refuses to overwrite data unless --reset is given", async () => {
  await assert.rejects(seed(), /already has/);
});

test("seeded loans have consistent schedules", async () => {
  const active = await Loan.findOne({ loanId: "FL0001" });
  const payments = await Payment.find({ loanId: active._id });
  assert.equal(payments.length, 12);
  assert.equal(payments.reduce((s, p) => s + p.amount, 0), active.totalRepayable);
  const paid = payments.filter((p) => p.status === "Paid").reduce((s, p) => s + p.amount, 0);
  assert.equal(active.remainingBalance, active.totalRepayable - paid);
  assert.equal(payments.filter((p) => p.status === "Overdue").length, 1);
});

test("demo walkthrough: ravi pays his overdue installment", async () => {
  const ravi = await loginAs("ravi");
  const loans = (await ravi.get("/api/loans/my-loans")).body.loans;
  const active = loans.find((l) => l.loanId === "FL0001");
  assert.equal(active.repaymentStatus, "Overdue");

  const res = await ravi.post(`/api/loans/${active._id}/repay`);
  assert.equal(res.status, 200, res.body.message);
  const after = (await ravi.get("/api/loans/my-loans")).body.loans.find((l) => l.loanId === "FL0001");
  assert.equal(after.repaymentStatus, "On Track");
});

test("demo walkthrough: admin approves FL0004, vikram funds it", async () => {
  const admin = await loginAs("admin");
  const pending = (await admin.get("/api/loans?status=Pending")).body.loans[0];
  assert.equal(pending.loanId, "FL0004");
  assert.equal((await admin.patch(`/api/loans/${pending._id}/approve`)).status, 200);

  const vikram = await loginAs("vikram");
  const res = await vikram.post(`/api/loans/${pending._id}/fund`);
  assert.equal(res.status, 200, res.body.message);
});

test("demo walkthrough: admin verifies arjun's KYC", async () => {
  const admin = await loginAs("admin");
  const reviews = (await admin.get("/api/kyc/reviews?status=Pending")).body.reviews;
  assert.equal(reviews.length, 1);
  const res = await admin.patch(`/api/kyc/${reviews[0].farmerId}/verify`);
  assert.equal(res.status, 200, res.body.message);
});

test("seed --reset starts over cleanly", async () => {
  await seed("--reset");
  assert.equal(await Loan.countDocuments(), 5);
});
