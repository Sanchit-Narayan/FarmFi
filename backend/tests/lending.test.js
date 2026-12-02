/*
|--------------------------------------------------------------------------
| API TESTS: the full lending loop against a real (in-memory) MongoDB
|--------------------------------------------------------------------------
| Run with `npm test`. mongodb-memory-server downloads a MongoDB binary on
| first run (cached afterwards).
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
import Lender from "../models/Lender.js";
import Farmer from "../models/Farmer.js";

let mongo;
let app;
const uploadedFiles = new Set();

const PDF = Buffer.from("%PDF-1.4\n% test document\n%%EOF\n");

/** A logged-in client (supertest agent keeps the session cookie). */
const loginAs = async (username, password = "secret123") => {
  const agent = request.agent(app);
  const res = await agent.post("/api/auth/login").send({ username, password });
  assert.equal(res.status, 200, res.body.message);
  return agent;
};

const register = (body) =>
  request(app)
    .post("/api/auth/register")
    .send({ password: "secret123", email: `${body.username}@test.in`, phone: "9000000000", ...body });

const balanceOf = async (username) => {
  const user = await User.findOne({ username });
  return (await Wallet.findOne({ userId: user._id }))?.balance;
};

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());
  app = createApp({
    sessionSecret: "test-secret",
    sessionStore: new session.MemoryStore(),
    clientOrigin: "http://localhost:5173"
  });

  // Admins can't sign up through the API, so create one directly
  await User.create({
    username: "admin",
    email: "admin@test.in",
    password: await bcrypt.hash("secret123", 10),
    role: "Admin"
  });
});

after(async () => {
  for (const name of uploadedFiles) {
    fs.rmSync(path.join(KYC_UPLOAD_DIR, name), { force: true });
  }
  await mongoose.disconnect();
  await mongo?.stop();
});

describe("access control", () => {
  test("API rejects anonymous users", async () => {
    const res = await request(app).get("/api/wallet/me");
    assert.equal(res.status, 401);
  });

  test("nobody can sign up as Admin", async () => {
    const res = await register({ username: "sneaky", role: "Admin", fullName: "Sneaky" });
    assert.equal(res.status, 400);
  });

  test("transactions cannot be created by hand", async () => {
    await register({ username: "mallory", role: "Farmer", fullName: "Mallory" });
    const mallory = await loginAs("mallory");
    const res = await mallory.post("/api/transactions").send({ type: "Deposit", amount: 1e9 });
    assert.equal(res.status, 404);
  });

  test("farmers cannot read admin payment data", async () => {
    const mallory = await loginAs("mallory");
    const res = await mallory.get("/api/payments");
    assert.equal(res.status, 403);
  });

  test("malformed JSON is a 400, not a crash", async () => {
    const res = await request(app)
      .post("/api/auth/login")
      .set("Content-Type", "application/json")
      .send("{not json");
    assert.equal(res.status, 400);
  });
});

describe("lending loop: KYC → apply → approve → fund → repay", () => {
  let farmer;
  let lender;
  let admin;
  let loanId;

  test("signup creates a profile and an empty wallet", async () => {
    assert.equal((await register({ username: "kisan", role: "Farmer", fullName: "Kisan Rao" })).status, 201);
    assert.equal((await register({ username: "investor", role: "Lender", fullName: "Ira Investor" })).status, 201);
    farmer = await loginAs("kisan");
    lender = await loginAs("investor");
    admin = await loginAs("admin");

    const me = await farmer.get("/api/kyc/me");
    assert.equal(me.body.kyc.kycStatus, "Not Submitted");
    assert.equal(await balanceOf("kisan"), 0);
  });

  test("a farmer without verified KYC cannot apply", async () => {
    const res = await farmer.post("/api/loans").send({ purpose: "Seeds", amount: 12000, durationMonths: 6 });
    assert.equal(res.status, 403);
  });

  test("uploading both required documents sends KYC for review", async () => {
    for (const documentType of ["ID Proof", "Farm Ownership"]) {
      const res = await farmer
        .post("/api/kyc/upload")
        .field("documentType", documentType)
        .attach("document", PDF, { filename: "doc.pdf", contentType: "application/pdf" });
      assert.equal(res.status, 201, res.body.message);
    }
    const farmerDoc = await Farmer.findOne({ fullName: "Kisan Rao" });
    farmerDoc.kycDocuments.forEach((d) => d.storedName && uploadedFiles.add(d.storedName));
    assert.equal(farmerDoc.kycStatus, "Pending");

    const verify = await admin.patch(`/api/kyc/${farmerDoc._id}/verify`);
    assert.equal(verify.status, 200, verify.body.message);
  });

  test("applying prices the loan with 12% simple interest", async () => {
    const res = await farmer.post("/api/loans").send({ purpose: "Seeds", amount: 12000, durationMonths: 6 });
    assert.equal(res.status, 201, res.body.message);
    loanId = res.body.loan._id;
    assert.equal(res.body.loan.status, "Pending");
    assert.equal(res.body.loan.interestRate, 12);
    assert.equal(res.body.loan.totalRepayable, 12720); // 12000 + 12000 × 12% × 6/12
  });

  test("lenders only see a loan once an admin approves it", async () => {
    let available = await lender.get("/api/loans/available");
    assert.equal(available.body.loans.length, 0);

    const approve = await admin.patch(`/api/loans/${loanId}/approve`);
    assert.equal(approve.status, 200);

    available = await lender.get("/api/loans/available");
    assert.equal(available.body.loans.length, 1);
  });

  test("funding fails cleanly when the lender's wallet is too low", async () => {
    const res = await lender.post(`/api/loans/${loanId}/fund`);
    assert.equal(res.status, 400);
    const loan = await Loan.findById(loanId);
    assert.equal(loan.status, "Approved");
    assert.equal(loan.lenderId, undefined);
  });

  test("deposit validates the amount", async () => {
    assert.equal((await lender.post("/api/wallet/deposit").send({ amount: -5 })).status, 400);
    assert.equal((await lender.post("/api/wallet/deposit").send({ amount: "abc" })).status, 400);
    assert.equal((await lender.post("/api/wallet/deposit").send({ amount: 2e6 })).status, 400);
  });

  test("funding moves the money and creates the repayment schedule", async () => {
    const dep = await lender.post("/api/wallet/deposit").send({ amount: 20000, method: "UPI" });
    assert.equal(dep.status, 200);

    const res = await lender.post(`/api/loans/${loanId}/fund`);
    assert.equal(res.status, 200, res.body.message);
    assert.equal(await balanceOf("investor"), 8000);
    assert.equal(await balanceOf("kisan"), 12000);

    const loan = await Loan.findById(loanId);
    assert.equal(loan.status, "Active");
    assert.equal(loan.remainingBalance, 12720);

    const schedule = await Payment.find({ loanId }).sort({ installmentNumber: 1 });
    assert.equal(schedule.length, 6);
    assert.equal(schedule.reduce((s, p) => s + p.amount, 0), 12720);
    assert.ok(schedule.every((p) => p.status === "Pending"));
    assert.ok(schedule[0].dueDate > new Date());
  });

  test("a loan cannot be funded twice", async () => {
    const again = await lender.post(`/api/loans/${loanId}/fund`);
    assert.equal(again.status, 409);
  });

  test("late installments are flagged overdue", async () => {
    const first = await Payment.findOne({ loanId, installmentNumber: 1 });
    first.dueDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    await first.save();

    const res = await farmer.get("/api/loans/my-loans");
    const loan = res.body.loans.find((l) => l._id === loanId);
    assert.equal(loan.repaymentStatus, "Overdue");
    assert.equal(loan.nextPayment.status, "Overdue");
    assert.equal(loan.nextPayment.installmentNumber, 1);

    const adminView = await admin.get("/api/payments?status=Overdue");
    assert.equal(adminView.body.payments.length, 1);
    assert.equal(adminView.body.summary.byStatus.Overdue.count, 1);
  });

  test("paying an installment moves money to the lender and clears the overdue flag", async () => {
    const res = await farmer.post(`/api/loans/${loanId}/repay`);
    assert.equal(res.status, 200, res.body.message);
    assert.equal(res.body.payment.installmentNumber, 1);
    assert.equal(await balanceOf("kisan"), 12000 - 2120);
    assert.equal(await balanceOf("investor"), 8000 + 2120);

    const loan = await Loan.findById(loanId);
    assert.equal(loan.repaymentStatus, "On Track");
    assert.equal(loan.remainingBalance, 12720 - 2120);
  });

  test("only the borrower can repay", async () => {
    const res = await lender.post(`/api/loans/${loanId}/repay`);
    assert.equal(res.status, 403);
    const other = await loginAs("mallory");
    const res2 = await other.post(`/api/loans/${loanId}/repay`);
    assert.equal(res2.status, 404);
  });

  test("a short wallet is refused and nothing changes", async () => {
    // Pay installments 2–5, leaving 12000 − 5 × 2120 = 1400 (< 2120)
    for (let i = 0; i < 4; i++) {
      assert.equal((await farmer.post(`/api/loans/${loanId}/repay`)).status, 200);
    }
    assert.equal(await balanceOf("kisan"), 1400);

    const res = await farmer.post(`/api/loans/${loanId}/repay`);
    assert.equal(res.status, 400);
    assert.equal(await balanceOf("kisan"), 1400);
    const last = await Payment.findOne({ loanId, installmentNumber: 6 });
    assert.equal(last.status, "Pending");
  });

  test("the final installment completes the loan; lender earns the interest", async () => {
    await farmer.post("/api/wallet/deposit").send({ amount: 1000 });
    const res = await farmer.post(`/api/loans/${loanId}/repay`);
    assert.equal(res.status, 200, res.body.message);
    assert.equal(res.body.completed, true);

    const loan = await Loan.findById(loanId);
    assert.equal(loan.status, "Completed");
    assert.equal(loan.remainingBalance, 0);
    assert.equal(await balanceOf("investor"), 8000 + 12720); // 720 interest earned
    assert.equal(await balanceOf("kisan"), 1400 + 1000 - 2120);

    const again = await farmer.post(`/api/loans/${loanId}/repay`);
    assert.equal(again.status, 409);

    const lenderProfile = await Lender.findOne({ fullName: "Ira Investor" });
    assert.equal(lenderProfile.activeInvestments, 0);
    const investments = await lender.get("/api/loans/my-investments");
    assert.equal(investments.body.loans[0].repaidPercent, 100);
  });

  test("every money movement is in the ledger", async () => {
    const res = await farmer.get("/api/wallet/me");
    const types = res.body.transactions.map((t) => t.type);
    assert.equal(types.filter((t) => t === "Repayment").length, 6);
    assert.equal(types.filter((t) => t === "Disbursement").length, 1);
    assert.equal(types.filter((t) => t === "Deposit").length, 1);
  });
});

describe("wallet safety", () => {
  test("parallel withdrawals can never overdraw a wallet", async () => {
    await register({ username: "racer", role: "Lender", fullName: "Racer" });
    const racer = await loginAs("racer");
    await racer.post("/api/wallet/deposit").send({ amount: 1000 });

    const results = await Promise.all(
      Array.from({ length: 5 }, () => racer.post("/api/wallet/withdraw").send({ amount: 600 }))
    );
    assert.equal(results.filter((r) => r.status === 200).length, 1);
    assert.equal(await balanceOf("racer"), 400);
  });
});
