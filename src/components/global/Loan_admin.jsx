import React from 'react';
import './Loan_admin.css';

const LoanRequests = () => {
  const loanData = [
    {
      farmer: 'Shail Shaji',
      farm: 'Wheat Farm',
      amount: 'Rs. 2,500',
      purpose: 'Seeds & Equipment',
      status: 'Pending',
      statusColor: '#f59e0b',
    },
    {
      farmer: 'Priya Patel',
      farm: 'Rice Farm',
      amount: 'Rs. 1,800',
      purpose: 'Irrigation System',
      status: 'Approved',
      statusColor: '#10b981',
    },
  ];

  return (
    <div className="loan-container">
      <div className="loan-header">
        <h3>Recent Loan Requests</h3>
      </div>

      <div className="loan-table-wrapper">
        <table className="loan-table">
          <thead>
            <tr>
              <th>Farmer</th>
              <th>Amount</th>
              <th>Purpose</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loanData.map((loan, index) => (
              <tr
                key={index}
                className={index < loanData.length - 1 ? 'with-border' : ''}
              >
                <td>
                  <div className="farmer-name">{loan.farmer}</div>
                  <div className="farmer-farm">{loan.farm}</div>
                </td>
                <td className="loan-amount">{loan.amount}</td>
                <td className="loan-purpose">{loan.purpose}</td>
                <td>
                  <span
                    className={`loan-status ${
                      loan.status === 'Approved' ? 'approved' : 'pending'
                    }`}
                    style={{ color: loan.statusColor }}
                  >
                    {loan.status}
                  </span>
                </td>
                <td>
                  <div className="loan-actions">
                    <button className="btn-review">
                      {loan.status === 'Approved' ? 'View Details' : 'Review'}
                    </button>
                    {loan.status === 'Pending' && (
                      <button className="btn-approve">Approve</button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LoanRequests;
