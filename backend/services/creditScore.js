import Loan from "../models/Loan.js";
import Payment from "../models/Payment.js";

/*
|--------------------------------------------------------------------------
| FARM CREDIT SCORE (300–900)
|--------------------------------------------------------------------------
| A simple, explainable score built only from what FarmFi knows. Every
| point comes from one of six factors, and each factor is shown to the
| farmer and to lenders so nobody has to guess why a score is what it is.
|
|   Identity verified (KYC)          up to 100
|   Repayment record                 up to 250  (on-time vs late, overdue now)
|   Loans fully repaid               up to 100
|   Farm details on file             up to  50
|   Current borrowing                up to  50  (fewer active loans is better)
|   Time with FarmFi                 up to  50
*/
const BASE = 300;
const DAY = 24 * 60 * 60 * 1000;
// A payment made by the end of its due date counts as on time
const GRACE = DAY;

export const bandFor = (score) =>
  score >= 750 ? "Excellent" : score >= 650 ? "Good" : score >= 550 ? "Fair" : "Building";

const factor = (key, label, points, max, detail) => ({ key, label, points: Math.round(points), max, detail });

/** Score one farmer from their profile, loans and installments. */
export const scoreFrom = (farmer, loans, payments, now = new Date()) => {
  const paid = payments.filter((p) => p.status === "Paid");
  const late = paid.filter((p) => p.paidAt && new Date(p.paidAt) - new Date(p.dueDate) > GRACE);
  const overdueNow = payments.filter((p) => p.status === "Overdue");
  const onTime = paid.length - late.length;

  // Repayment record: no history starts in the middle, then moves with the record
  let repayment;
  let repaymentDetail;
  if (!paid.length && !overdueNow.length) {
    repayment = 125;
    repaymentDetail = "No repayments yet";
  } else {
    const ratio = paid.length ? onTime / paid.length : 0;
    const experience = Math.min(1, paid.length / 6); // six on-time payments earn full trust
    repayment = 125 + 125 * ratio * experience - 25 * late.length - 60 * overdueNow.length;
    repayment = Math.max(0, Math.min(250, repayment));
    repaymentDetail = [
      `${onTime} of ${paid.length} paid on time`,
      overdueNow.length ? `${overdueNow.length} overdue now` : null
    ]
      .filter(Boolean)
      .join(" · ");
  }

  const completed = loans.filter((l) => l.status === "Completed").length;
  const active = loans.filter((l) => l.status === "Active").length;

  const fd = farmer.farmDetails || {};
  const farmFields = [fd.farmName, fd.farmType, fd.farmSize, fd.location?.state || fd.location?.city];
  const filled = farmFields.filter((v) => v !== undefined && v !== null && v !== "").length;

  const months = farmer.createdAt ? Math.max(0, (now - new Date(farmer.createdAt)) / (30 * DAY)) : 0;

  const factors = [
    factor(
      "kyc",
      "Identity verified",
      farmer.kycStatus === "Verified" ? 100 : 0,
      100,
      farmer.kycStatus === "Verified" ? "ID and land papers checked" : "Not verified yet"
    ),
    factor("repayment", "Repayment record", repayment, 250, repaymentDetail),
    factor(
      "completed",
      "Loans fully repaid",
      Math.min(100, completed * 50),
      100,
      completed ? `${completed} loan${completed === 1 ? "" : "s"} repaid` : "None yet"
    ),
    factor("farm", "Farm details", (filled / farmFields.length) * 50, 50, `${filled} of ${farmFields.length} filled in`),
    factor(
      "load",
      "Current borrowing",
      active === 0 ? 50 : active === 1 ? 35 : active === 2 ? 15 : 0,
      50,
      active ? `${active} active loan${active === 1 ? "" : "s"}` : "No active loans"
    ),
    factor(
      "tenure",
      "Time with FarmFi",
      Math.min(50, months * 5),
      50,
      months < 1 ? "New this month" : `${Math.floor(months)} month${Math.floor(months) === 1 ? "" : "s"}`
    )
  ];

  const score = BASE + factors.reduce((s, f) => s + f.points, 0);
  return { score, band: bandFor(score), min: 300, max: 900, factors };
};

/** Scores for many farmers at once: Map of farmerId -> score. */
export const creditScoresFor = async (farmers) => {
  const list = farmers.filter(Boolean);
  if (!list.length) return new Map();
  const ids = list.map((f) => f._id);

  const [loans, payments] = await Promise.all([
    Loan.find({ farmerId: { $in: ids } }).select("farmerId status").lean(),
    Payment.find({ farmerId: { $in: ids } }).select("farmerId status dueDate paidAt").lean()
  ]);

  const byFarmer = (rows) => {
    const map = new Map();
    rows.forEach((r) => {
      const key = String(r.farmerId);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(r);
    });
    return map;
  };
  const loansBy = byFarmer(loans);
  const paymentsBy = byFarmer(payments);

  return new Map(
    list.map((f) => [String(f._id), scoreFrom(f, loansBy.get(String(f._id)) || [], paymentsBy.get(String(f._id)) || [])])
  );
};

/** One farmer's score. */
export const creditScoreFor = async (farmer) => (await creditScoresFor([farmer])).get(String(farmer._id));
