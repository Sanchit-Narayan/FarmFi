import React from 'react';
import './LoanCard.css';

function LoanCard({ 
  title, 
  dueIn, 
  amount, 
  interestRate, 
  repaidPercentage, 
  repaidAmount, 
  totalAmount,
  interestType 
}) {
  return (
    <div className="loan-card">
      <div className="loan-header">
        <div>
          <h3>{title}</h3>
          <p className="loan-due">{dueIn}</p>
        </div>
        <div className="loan-amount">
          <div>{amount}</div>
          <div className={`interest-rate ${interestType === 'green' ? 'interest-green' : ''}`}>
            {interestRate}
          </div>
        </div>
      </div>
      <div className="loan-progress">
        <div className="progress-label">Repaid: {repaidPercentage}%</div>
        <div className="progress-amount">{repaidAmount} / {totalAmount}</div>
      </div>
      <div className="progress-bar">
        <div className="progress-fill" style={{width: `${repaidPercentage}%`}}></div>
      </div>
      <button className="payment-btn">Make Payment</button>
    </div>
  );
}

export default LoanCard;