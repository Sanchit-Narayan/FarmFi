import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, TriangleAlert } from 'lucide-react';
import { Progress, StatusBadge } from '../ui';
import { errorMessage } from '../../api/client';
import { formatDate, formatINR } from '../../utils/format';
import { planLabel } from '../../utils/schedule';

const STAGE_TEXT = {
  Pending: 'Waiting for a reviewer to approve it.',
  Approved: 'Approved. Lenders can now fund it; you get the money once it’s fully funded.',
  Funding: 'A lender is funding this loan right now.',
  Active: 'Funded. Pay each installment from your wallet.',
  Completed: 'Fully repaid. Well done.',
  Rejected: 'Not approved.',
};

// Pay the next installment from the wallet, with a confirm step
const RepayBox = ({ loan, walletBalance, onPay }) => {
  const [confirming, setConfirming] = useState(false);
  const [paying, setPaying] = useState(false);
  const [message, setMessage] = useState(null);
  const next = loan.nextPayment;
  if (!next) return null;

  const shortBy = Math.max(0, next.amount - (walletBalance || 0));

  const pay = async () => {
    setPaying(true);
    setMessage(null);
    try {
      const result = await onPay(loan);
      setMessage({ tone: 'success', text: result?.message || 'Installment paid' });
      setConfirming(false);
    } catch (err) {
      setMessage({ tone: 'error', text: errorMessage(err, 'Payment failed. Try again.') });
    } finally {
      setPaying(false);
    }
  };

  return (
    <div className="repay">
      {message && (
        <div className={`alert alert-${message.tone}`} role={message.tone === 'error' ? 'alert' : 'status'}>
          {message.text}
        </div>
      )}
      {shortBy > 0 ? (
        <>
          <p className="caption">
            Your wallet has {formatINR(walletBalance)}. Add {formatINR(shortBy)} more to pay this installment.
          </p>
          <Link to="/my-wallets" className="btn btn-secondary btn-block">Add money to wallet</Link>
        </>
      ) : confirming ? (
        <>
          <p className="caption">
            Pay {formatINR(next.amount)} from your wallet to{' '}
            {(loan.lenderCount || 1) > 1 ? `your ${loan.lenderCount} lenders` : loan.lenderId?.fullName || 'your lender'}?
          </p>
          <div className="repay-actions">
            <button className="btn btn-primary" onClick={pay} disabled={paying}>
              {paying ? 'Paying…' : 'Confirm payment'}
            </button>
            <button className="btn btn-ghost" onClick={() => setConfirming(false)} disabled={paying}>
              Cancel
            </button>
          </div>
        </>
      ) : (
        <button className="btn btn-primary btn-block" onClick={() => setConfirming(true)}>
          Pay installment {next.installmentNumber ? `#${next.installmentNumber} ` : ''}· {formatINR(next.amount)}
        </button>
      )}
    </div>
  );
};

export default function LoanCard({ loan, walletBalance, onPay }) {
  const total = loan.totalRepayable || loan.amount;
  const repaid = Math.max(0, total - (loan.remainingBalance ?? total));
  const progress = total ? Math.round((repaid / total) * 100) : 0;
  const overdue = loan.status === 'Active' && loan.repaymentStatus === 'Overdue';
  const next = loan.nextPayment;
  const funded = ['Active', 'Completed'].includes(loan.status);
  const raised = loan.fundedAmount || 0;
  const raising = loan.status === 'Approved';
  const lenders = loan.lenderCount || (loan.lenderId ? 1 : 0);

  return (
    <article className={`card loan-card ${overdue ? 'is-overdue' : ''}`}>
      <div className="loan-card-head">
        <div style={{ minWidth: 0 }}>
          <div className="caption num">{loan.loanId}</div>
          <h3 className="loan-card-title">{loan.purpose}</h3>
        </div>
        <StatusBadge status={overdue ? 'Overdue' : loan.status} />
      </div>

      <div className="loan-card-amount">
        <span className="num">{formatINR(loan.amount)}</span>
        <span className="caption">
          {loan.interestRate}% a year · {loan.durationMonths} months
        </span>
      </div>

      {raising && (
        <div className="loan-card-progress">
          <Progress value={(raised / loan.amount) * 100} />
          <div className="loan-card-progress-text">
            <span className="num">{formatINR(raised)} raised</span>
            <span className="num muted">
              {lenders ? `${lenders} lender${lenders === 1 ? '' : 's'} · ` : ''}
              {formatINR(loan.amount - raised)} to go
            </span>
          </div>
        </div>
      )}

      {funded && (
        <div className="loan-card-progress">
          <Progress value={progress} alert={overdue} />
          <div className="loan-card-progress-text">
            <span className="num">{formatINR(repaid)} repaid</span>
            <span className="num muted">{formatINR(loan.remainingBalance)} left</span>
          </div>
        </div>
      )}

      <dl className="kv">
        <dt>Total to repay</dt>
        <dd>{formatINR(total)}</dd>
        <dt>Repayment</dt>
        <dd>{planLabel(loan).replace('Repaid ', '').replace(/^./, (c) => c.toUpperCase())}</dd>
        {funded && loan.lenderId?.fullName && (
          <>
            <dt>Funded by</dt>
            <dd>{lenders > 1 ? `${loan.lenderId.fullName} + ${lenders - 1} more` : loan.lenderId.fullName}</dd>
          </>
        )}
        {funded && loan.dueDate && (
          <>
            <dt>Final installment</dt>
            <dd>{formatDate(loan.dueDate)}</dd>
          </>
        )}
      </dl>

      {next && loan.status === 'Active' && (
        <div className={`next-due ${next.status === 'Overdue' ? 'is-overdue' : ''}`}>
          {next.status === 'Overdue' ? <TriangleAlert size={18} aria-hidden="true" /> : <CalendarClock size={18} aria-hidden="true" />}
          <div>
            <div className="next-due-title">
              {next.status === 'Overdue' ? 'Overdue since ' : 'Next installment due '}
              {formatDate(next.dueDate)}
            </div>
            <div className="caption num">
              {formatINR(next.amount)}
              {next.unpaidCount > 1 && ` · ${next.unpaidCount} installments left`}
            </div>
          </div>
        </div>
      )}

      {loan.status !== 'Active' && <p className="caption">{STAGE_TEXT[loan.status]}</p>}
      {loan.status === 'Rejected' && loan.rejectionReason && (
        <p className="caption negative">Reason: {loan.rejectionReason}</p>
      )}

      {loan.status === 'Active' && onPay && <RepayBox loan={loan} walletBalance={walletBalance} onPay={onPay} />}
    </article>
  );
}
