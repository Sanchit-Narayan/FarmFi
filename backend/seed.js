/*
|--------------------------------------------------------------------------
| DEMO DATA SEED
|--------------------------------------------------------------------------
| npm run seed           -> loads demo data into an EMPTY database
| npm run seed -- --reset -> wipes FarmFi collections first, then loads
|
| Safety: it refuses to run with NODE_ENV=production, and refuses any
| database that isn't on this machine unless you add --allow-remote
| (for a separate demo database, never the live one).
|
| Creates an admin, farmers, lenders, wallets, and loans at every stage
| so every screen has something real to show. All demo accounts share
| the password printed at the end.
*/
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";

import User from "./models/User.js";
import Farmer from "./models/Farmer.js";
import Lender from "./models/Lender.js";
import Loan from "./models/Loan.js";
import Payment from "./models/Payment.js";
import Wallet from "./models/Wallet.js";
import Transaction from "./models/Transaction.js";
import Investment from "./models/Investment.js";
import { buildSchedule, totalRepayableFor } from "./services/repayments.js";
import { KYC_UPLOAD_DIR } from "./config/paths.js";
import { isLocalMongoUri } from "./config/database.js";

dotenv.config();

const DEMO_PASSWORD = "demo1234";
const reset = process.argv.includes("--reset");

/* A one-page PDF that just says what it is, so admins can open demo documents. */
const placeholderPdf = (text) => {
  const content = `BT /F1 20 Tf 60 700 Td (${text.replace(/[()\\]/g, "")}) Tj ET`;
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>",
    `<< /Length ${content.length} >>\nstream\n${content}\nendstream`,
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>"
  ];
  let pdf = "%PDF-1.4\n";
  const offsets = [];
  objects.forEach((obj, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${obj}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => {
    pdf += `${String(o).padStart(10, "0")} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return pdf;
};

const daysFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

const monthsFromNow = (n) => {
  const d = new Date();
  d.setMonth(d.getMonth() + n);
  return d;
};

const main = async () => {
  if (!process.env.MONGO_URI) {
    console.error("❌ MONGO_URI is not set. Copy .env.example to .env first.");
    process.exit(1);
  }
  if (process.env.NODE_ENV === "production") {
    console.error("❌ The demo seed never runs with NODE_ENV=production.");
    process.exit(1);
  }
  if (!isLocalMongoUri(process.env.MONGO_URI) && !process.argv.includes("--allow-remote")) {
    console.error(
      "❌ MONGO_URI points at a hosted database. The demo seed only runs against a local one.\n" +
        "   For a separate demo database you really mean to fill, add --allow-remote."
    );
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log(`Connected to database "${mongoose.connection.name}"`);

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !reset) {
    console.error(
      `❌ The database already has ${existingUsers} user(s). ` +
        "Run `npm run seed -- --reset` to wipe FarmFi data and reseed."
    );
    process.exit(1);
  }

  if (reset) {
    await Promise.all(
      [User, Farmer, Lender, Loan, Payment, Wallet, Transaction, Investment].map((m) =>
        m.deleteMany({})
      )
    );
    await mongoose.connection.db
      .collection("sessions")
      .deleteMany({})
      .catch(() => {});
    console.log("Cleared existing FarmFi data");
  }

  const password = await bcrypt.hash(DEMO_PASSWORD, 10);

  /* ---------------------------- Users ---------------------------- */
  const [admin, ravi, meena, arjun, priya, vikram] = await User.create([
    { username: "admin", password, role: "Admin", email: "admin@farmfi.demo" },
    { username: "ravi", password, role: "Farmer", email: "ravi@farmfi.demo" },
    { username: "meena", password, role: "Farmer", email: "meena@farmfi.demo" },
    { username: "arjun", password, role: "Farmer", email: "arjun@farmfi.demo" },
    { username: "priya", password, role: "Lender", email: "priya@farmfi.demo" },
    { username: "vikram", password, role: "Lender", email: "vikram@farmfi.demo" }
  ]);

  /* --------------------------- Farmers --------------------------- */
  const verified = {
    kycStatus: "Verified",
    kycVerifiedDate: new Date(),
    verifiedBy: admin._id
  };
  fs.mkdirSync(KYC_UPLOAD_DIR, { recursive: true });
  const doc = (owner, documentType, status) => {
    const slug = documentType.toLowerCase().replace(/ /g, "-");
    const storedName = `demo-${owner}-${slug}.pdf`;
    const pdf = placeholderPdf(`FarmFi demo: ${documentType} for ${owner}`);
    fs.writeFileSync(path.join(KYC_UPLOAD_DIR, storedName), pdf);
    return {
      documentType,
      storedName,
      originalName: `${slug}.pdf`,
      mimeType: "application/pdf",
      size: Buffer.byteLength(pdf),
      verificationStatus: status
    };
  };

  const [raviF, meenaF] = await Farmer.create([
    {
      userId: ravi._id,
      fullName: "Ravi Kumar",
      email: ravi.email,
      phone: "9876500001",
      farmDetails: {
        farmName: "Kumar Wheat Fields",
        farmType: "Wheat",
        farmSize: 12,
        location: { address: "Village Rampur", city: "Ludhiana", state: "Punjab", country: "India", pincode: "141001" }
      },
      ...verified,
      kycDocuments: [doc("ravi", "ID Proof", "Verified"), doc("ravi", "Farm Ownership", "Verified")]
    },
    {
      userId: meena._id,
      fullName: "Meena Devi",
      email: meena.email,
      phone: "9876500002",
      farmDetails: {
        farmName: "Green Valley Organics",
        farmType: "Vegetable",
        farmSize: 5,
        location: { address: "Near Canal Road", city: "Nashik", state: "Maharashtra", country: "India", pincode: "422001" }
      },
      ...verified,
      kycDocuments: [doc("meena", "ID Proof", "Verified"), doc("meena", "Farm Ownership", "Verified")]
    },
    {
      userId: arjun._id,
      fullName: "Arjun Reddy",
      email: arjun.email,
      phone: "9876500003",
      farmDetails: {
        farmName: "Reddy Cotton Farm",
        farmType: "Cotton",
        farmSize: 8,
        location: { address: "Main Road", city: "Guntur", state: "Andhra Pradesh", country: "India", pincode: "522001" }
      },
      kycStatus: "Pending",
      kycSubmittedAt: new Date(),
      kycDocuments: [doc("arjun", "ID Proof", "Pending"), doc("arjun", "Farm Ownership", "Pending")]
    }
  ]);

  /* --------------------------- Lenders --------------------------- */
  const [priyaL] = await Lender.create([
    {
      userId: priya._id,
      fullName: "Priya Sharma",
      email: priya.email,
      phone: "9876500004",
      verificationStatus: "Verified",
      totalAmountLent: 290000,
      activeInvestments: 2
    },
    {
      userId: vikram._id,
      fullName: "Vikram Singh",
      email: vikram.email,
      phone: "9876500005",
      verificationStatus: "Verified"
    }
  ]);

  /* --------------------------- Wallets --------------------------- */
  const wallets = await Wallet.create([
    { userId: ravi._id, balance: 42000 },
    { userId: meena._id, balance: 8000 },
    { userId: arjun._id, balance: 3000 },
    { userId: priya._id, balance: 350000 },
    { userId: vikram._id, balance: 500000 }
  ]);
  const walletOf = (user) =>
    wallets.find((w) => String(w.userId) === String(user._id));

  /* ---------------------------- Loans ---------------------------- */
  // Repayment terms come from the same code the app uses, so seeded loans
  // behave exactly like ones funded through the UI.
  const priced = (loan) => {
    const totalRepayable = totalRepayableFor({ interestRate: 12, ...loan });
    return { interestRate: 12, totalRepayable, remainingBalance: totalRepayable, ...loan };
  };

  // FL0001 was funded 4 months and 5 days ago: three installments are paid
  // and the fourth is 5 days late, so it shows up as overdue.
  const activeFundedAt = daysFromNow(-5);
  activeFundedAt.setMonth(activeFundedAt.getMonth() - 4);
  const completedFundedAt = monthsFromNow(-9);

  const [activeLoan, completedLoan, sharedLoan] = await Loan.create([
    priced({
      loanId: "FL0001",
      farmerId: raviF._id,
      lenderId: priyaL._id,
      fundedBy: [priya._id],
      fundedAmount: 150000,
      lenderCount: 1,
      purpose: "Seeds and fertiliser for rabi wheat",
      amount: 150000,
      durationMonths: 12,
      status: "Active",
      repaymentStatus: "Overdue",
      approvedBy: admin._id,
      approvedAt: activeFundedAt,
      fundedAt: activeFundedAt
    }),
    priced({
      loanId: "FL0002",
      farmerId: raviF._id,
      lenderId: priyaL._id,
      fundedBy: [priya._id],
      fundedAmount: 60000,
      lenderCount: 1,
      purpose: "Drip irrigation kit",
      amount: 60000,
      durationMonths: 6,
      status: "Completed",
      repaymentStatus: "Paid",
      approvedBy: admin._id,
      approvedAt: completedFundedAt,
      fundedAt: completedFundedAt,
      completedAt: monthsFromNow(-3)
    }),
    priced({
      loanId: "FL0003",
      farmerId: meenaF._id,
      purpose: "Polyhouse for off-season vegetables",
      amount: 200000,
      durationMonths: 24,
      // Repaid after the March and October vegetable harvests
      repaymentPlan: "harvest",
      harvestMonths: [3, 10],
      dueDate: monthsFromNow(24),
      // Priya has put in ₹80,000; ₹1,20,000 is still needed
      lenderId: priyaL._id,
      fundedBy: [priya._id],
      fundedAmount: 80000,
      lenderCount: 1,
      status: "Approved",
      approvedBy: admin._id,
      approvedAt: new Date()
    }),
    priced({
      loanId: "FL0004",
      farmerId: meenaF._id,
      purpose: "Organic certification fees",
      amount: 25000,
      durationMonths: 6,
      dueDate: monthsFromNow(6),
      status: "Pending"
    }),
    priced({
      loanId: "FL0005",
      farmerId: meenaF._id,
      purpose: "Second-hand tractor",
      amount: 900000,
      durationMonths: 36,
      dueDate: monthsFromNow(36),
      status: "Rejected",
      rejectionReason: "Loan amount is too high for the farm's size and income"
    })
  ]);

  // Keep farmer totals consistent with the loans above
  raviF.totalBorrowed = 210000;
  raviF.activeLoanCount = 1;
  await raviF.save();

  // Ravi has been with FarmFi for a year (counts towards his credit score)
  await Farmer.collection.updateOne({ _id: raviF._id }, { $set: { createdAt: monthsFromNow(-12) } });
  await Farmer.collection.updateOne({ _id: meenaF._id }, { $set: { createdAt: monthsFromNow(-3) } });

  /* --------------------------- Payments -------------------------- */
  // Full monthly schedules for the funded loans; the first `paidCount`
  // installments are marked paid on their due date.
  const schedule = (loan, fundedAt, paidCount) =>
    buildSchedule(loan, fundedAt).map((p) =>
      p.installmentNumber <= paidCount
        ? {
            ...p,
            status: "Paid",
            paidAt: p.dueDate,
            paymentMethod: "Wallet",
            transactionRef: `RPY-${loan.loanId}-${p.installmentNumber}`
          }
        : p
    );

  const payments = await Payment.insertMany([
    ...schedule(activeLoan, activeFundedAt, 3),
    ...schedule(completedLoan, completedFundedAt, completedLoan.durationMonths)
  ]);

  const paidOnActive = payments
    .filter((p) => String(p.loanId) === String(activeLoan._id) && p.status === "Paid")
    .reduce((sum, p) => sum + p.amount, 0);
  const lastActiveInstallment = payments
    .filter((p) => String(p.loanId) === String(activeLoan._id))
    .at(-1);

  activeLoan.remainingBalance = activeLoan.totalRepayable - paidOnActive;
  activeLoan.dueDate = lastActiveInstallment.dueDate;
  completedLoan.remainingBalance = 0;
  completedLoan.dueDate = monthsFromNow(-3);
  await Promise.all([activeLoan.save(), completedLoan.save()]);

  /* ------------------------- Lender shares ----------------------- */
  await Investment.create([
    { loanId: activeLoan._id, lenderId: priyaL._id, lenderUserId: priya._id, amount: 150000, repaid: paidOnActive, status: "Active" },
    { loanId: completedLoan._id, lenderId: priyaL._id, lenderUserId: priya._id, amount: 60000, repaid: completedLoan.totalRepayable, status: "Completed" },
    { loanId: sharedLoan._id, lenderId: priyaL._id, lenderUserId: priya._id, amount: 80000, status: "Committed" }
  ]);

  /* ------------------------- Transactions ------------------------ */
  const tx = (user, type, amount, loan, note, date, transactionRef) => ({
    userId: user._id,
    walletId: walletOf(user)._id,
    loanId: loan?._id,
    type,
    amount,
    status: "Success",
    paymentMethod: "Wallet",
    transactionRef,
    note,
    date
  });

  const loanById = { [activeLoan._id]: activeLoan, [completedLoan._id]: completedLoan };
  const repaymentTx = payments
    .filter((p) => p.status === "Paid")
    .flatMap((p) => {
      const loan = loanById[p.loanId];
      const label = `installment ${p.installmentNumber} of ${loan.loanId}`;
      return [
        tx(ravi, "Repayment", p.amount, loan, `Paid ${label}`, p.paidAt, p.transactionRef),
        tx(priya, "Repayment Received", p.amount, loan, `Received ${label}`, p.paidAt, p.transactionRef)
      ];
    });

  await Transaction.create([
    tx(priya, "Investment", 150000, activeLoan, "Funded loan FL0001", activeFundedAt),
    tx(ravi, "Disbursement", 150000, activeLoan, "Loan FL0001 disbursed", activeFundedAt),
    tx(priya, "Investment", 60000, completedLoan, "Funded loan FL0002", completedFundedAt),
    tx(ravi, "Disbursement", 60000, completedLoan, "Loan FL0002 disbursed", completedFundedAt),
    tx(priya, "Investment", 80000, sharedLoan, "Funded ₹80,000 of loan FL0003", daysFromNow(-1)),
    ...repaymentTx,
    { ...tx(vikram, "Deposit", 500000, null, "Added via Bank Transfer", monthsFromNow(-1)), paymentMethod: "Bank Transfer" }
  ]);

  console.log("\n✅ Demo data loaded. Log in with any of these (password: " + DEMO_PASSWORD + "):\n");
  console.table([
    { username: "admin", role: "Admin", notes: "Reviews KYC and loans" },
    { username: "ravi", role: "Farmer", notes: "1 active loan with an overdue installment, 1 repaid loan" },
    { username: "meena", role: "Farmer", notes: "Harvest-repaid loan 40% funded, plus pending / rejected" },
    { username: "arjun", role: "Farmer", notes: "KYC waiting for admin review" },
    { username: "priya", role: "Lender", notes: "Funded Ravi's loans; ₹80,000 into Meena's FL0003" },
    { username: "vikram", role: "Lender", notes: "₹5,00,000 to invest; can fund the rest of FL0003" }
  ]);

  await mongoose.disconnect();
};

main().catch(async (err) => {
  console.error("❌ Seed failed:", err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
