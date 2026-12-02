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
            <th className="amount">Amount</th>
            <th>Repaid</th>
            <th>Next installment</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {loans.map((inv) => {
            const overdue = inv.repaymentStatus === 'Overdue' && inv.status === 'Active';
            return (
              <tr key={inv._id} className={overdue ? 'is-alert' : ''}>
                <td>
                  <div className="cell-main">{inv.farmerId?.fullName || 'Farmer'}</div>
                  <div className="cell-sub">{inv.purpose} · <span className="num">{inv.loanId}</span> · {inv.interestRate}%</div>
                </td>
                <td className="amount num">{formatINR(inv.amount)}</td>
                <td style={{ minWidth: 140 }}>
                  <Progress value={inv.repaidPercent} alert={overdue} />
                  <div className="cell-sub num" style={{ marginTop: 6 }}>{inv.repaidPercent || 0}%</div>
                </td>
                <td className="num">
                  {inv.nextPayment ? (
                    <>
                      <div className="cell-main">{formatINR(inv.nextPayment.amount)}</div>
                      <div className="cell-sub">{formatDate(inv.nextPayment.dueDate)}</div>
                    </>
                  ) : '–'}
                </td>
                <td><StatusBadge status={overdue ? 'Overdue' : inv.status} /></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
