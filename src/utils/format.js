/** ₹1,50,000 style amounts. */
export const formatINR = (amount) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);

/** 5 Mar 2026 */
export const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    : '–';

/** Simple interest a lender earns over the loan's term. */
export const expectedInterest = (loan) =>
  Math.round(((loan.amount || 0) * (loan.interestRate || 0) * (loan.durationMonths || 0)) / 1200);
