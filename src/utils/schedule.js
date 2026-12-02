// Mirrors backend/services/repayments.js so the farmer sees the real schedule before applying.

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// Common Indian crop seasons, as harvest months (1-12)
export const SEASONS = [
  { key: 'rabi', label: 'Rabi', note: 'wheat, mustard, gram', months: [4] },
  { key: 'kharif', label: 'Kharif', note: 'rice, cotton, soybean', months: [11] },
  { key: 'both', label: 'Rabi + Kharif', note: 'two crops a year', months: [4, 11] },
];

const addMonths = (date, months) => {
  const d = new Date(date);
  const day = d.getDate();
  d.setDate(1);
  d.setMonth(d.getMonth() + months);
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  d.setDate(Math.min(day, last));
  return d;
};

export const dueDatesFor = ({ durationMonths, repaymentPlan, harvestMonths }, start = new Date()) => {
  const all = Array.from({ length: durationMonths || 1 }, (_, i) => addMonths(start, i + 1));
  if (repaymentPlan !== 'harvest') return all;
  const wanted = new Set(harvestMonths || []);
  const harvests = all
    .filter((d) => wanted.has(d.getMonth() + 1))
    .map((d) => new Date(d.getFullYear(), d.getMonth() + 1, 0, 12));
  return harvests.length ? harvests : [];
};

export const totalRepayable = (amount, rate, months) => Math.round(amount * (1 + (rate * months) / 1200));

/** [{ dueDate, amount }] with the last installment absorbing rounding. */
export const previewSchedule = (loan, start = new Date()) => {
  const dates = dueDatesFor(loan, start);
  if (!dates.length) return [];
  const total = totalRepayable(loan.amount || 0, loan.interestRate ?? 12, loan.durationMonths);
  const regular = Math.floor(total / dates.length);
  return dates.map((dueDate, i) => ({
    dueDate,
    amount: i === dates.length - 1 ? total - regular * (dates.length - 1) : regular,
  }));
};

/** "Repaid each month" / "Repaid at harvest: Apr, Nov" */
export const planLabel = (loan) =>
  loan?.repaymentPlan === 'harvest' && loan.harvestMonths?.length
    ? `Repaid at harvest: ${loan.harvestMonths.map((m) => MONTHS[m - 1]).join(', ')}`
    : 'Repaid monthly';
