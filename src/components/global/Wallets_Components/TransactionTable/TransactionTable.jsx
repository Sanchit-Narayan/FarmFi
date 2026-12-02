import React from 'react';
import { formatINR } from '../../../../utils/format';
import { isIncoming } from '../../../../utils/transactions';
import './TransactionTable.css';

const ICONS = {
  Deposit: '💰',
  Withdrawal: '🏦',
  Investment: '🌱',
  Disbursement: '📥',
  Repayment: '📤',
  'Repayment Received': '💵',
};

const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

const TransactionTable = ({ transactions }) => (
  <div className="transaction-table-container">
    <table className="transaction-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>Details</th>
          <th>Amount</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((tx) => {
          const incoming = isIncoming(tx);
          return (
            <tr key={tx._id}>
              <td>{formatDateTime(tx.date || tx.createdAt)}</td>
              <td>
                <div className="type-cell">
                  <span className="type-icon">{ICONS[tx.type] || '📋'}</span>
                  <span>{tx.type}</span>
                </div>
              </td>
              <td>
                {tx.note || '–'}
                {tx.transactionRef && <div className="transaction-id">{tx.transactionRef}</div>}
              </td>
              <td className={`amount ${incoming ? 'positive' : 'negative'}`}>
                {incoming ? '+' : '−'}
                {formatINR(tx.amount)}
              </td>
              <td>
                <span className={`status-badge ${tx.status === 'Success' ? 'completed' : (tx.status || '').toLowerCase()}`}>
                  {tx.status === 'Success' ? 'Completed' : tx.status}
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  </div>
);

export default TransactionTable;
