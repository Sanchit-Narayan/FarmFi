import React from 'react';
import './TransactionTable.css';

const TransactionTable = ({ transactions }) => {
  const getTransactionIcon = (type) => {
    const icons = {
      'Deposit': '💰',
      'Withdrawal': '💸',
      'Transfer': '🔄',
      'Pending': '⏳'
    };
    return icons[type] || '📋';
  };

  const getStatusClass = (status) => {
    return status.toLowerCase().replace(' ', '-');
  };

  return (
    <div className="transaction-table-container">
      <table className="transaction-table">
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>Date & Time</th>
            <th>Type</th>
            <th>Description</th>
            <th>Amount</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((transaction) => (
            <tr key={transaction.id}>
              <td className="transaction-id">{transaction.id}</td>
              <td>{transaction.dateTime}</td>
              <td>
                <div className="type-cell">
                  <span className="type-icon">{getTransactionIcon(transaction.type)}</span>
                  <span>{transaction.type}</span>
                </div>
              </td>
              <td>{transaction.description}</td>
              <td className={`amount ${transaction.amount > 0 ? 'positive' : 'negative'}`}>
                {transaction.amount > 0 ? '+' : ''}{transaction.currency} {Math.abs(transaction.amount).toFixed(2)}
              </td>
              <td>
                <span className={`status-badge ${getStatusClass(transaction.status)}`}>
                  {transaction.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TransactionTable;