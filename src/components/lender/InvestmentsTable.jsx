import React from 'react';
import { Progress, StatusBadge } from '../ui';
import { formatDate, formatINR } from '../../utils/format';

/** Ledger of loans a lender has funded. */
export default function InvestmentsTable({ loans }) {
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Farmer and loan</th>
            <th className="amount">Your share</th>
            <th>Progress</th>
            <th>Your next payment</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((inv) => {
            const overdue = inv.repaymentStatus === 'Overdue' && inv.status === 'Active';
            const raising = inv.status === 'Approved' || inv.status === 'Funding';
            const share = inv.myShare ?? inv.amount;
            return (
              <tr key={inv._id} className={overdue ? 'is-alert' : ''}>
                <td>
                  <div className="cell-main">{inv.farmerId?.fullName || 'Farmer'}</div>
                  <div className="cell-sub">{inv.purpose} · <span className="num">{inv.loanId}</span> · {inv.interestRate}%</div>
                </td>
                <td className="amount num">
                  <div className="cell-main">{formatINR(share)}</div>
                  {share !== inv.amount && <div className="cell-sub">of {formatINR(inv.amount)} · {inv.mySharePercent}%</div>}
                </td>
                <td style={{ minWidth: 150 }}>
                  {raising ? (
                    <>
                      <Progress value={((inv.fundedAmount || 0) / inv.amount) * 100} />
                      <div className="cell-sub num" style={{ marginTop: 6 }}>
                        {formatINR(inv.fundedAmount || 0)} of {formatINR(inv.amount)} raised
                      </div>
                    </>
                  ) : (
                    <>
                      <Progress value={inv.repaidPercent} alert={overdue} />
                      <div className="cell-sub num" style={{ marginTop: 6 }}>
                        {formatINR(inv.amountRepaid || 0)} back · {inv.repaidPercent || 0}%
                      </div>
                    </>
                  )}
                </td>
                <td className="num">
                  {inv.nextPayment ? (
                    <>
                      <div className="cell-main">{formatINR(inv.nextPayment.myAmount ?? inv.nextPayment.amount)}</div>
                      <div className="cell-sub">{formatDate(inv.nextPayment.dueDate)}</div>
                    </>
                  ) : '–'}
                </td>
                <td>
                  {raising ? <StatusBadge status="Funding">Raising</StatusBadge> : <StatusBadge status={overdue ? 'Overdue' : inv.status} />}
                  {inv.repaymentPlan === 'harvest' && <div className="cell-sub">At harvest</div>}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
