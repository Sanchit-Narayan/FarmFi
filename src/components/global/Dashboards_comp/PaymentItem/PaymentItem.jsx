import React from 'react';
import './PaymentItem.css';

function PaymentItem({ title, dueIn, amount }) {
  return (
    <div className="payment-item">
      <div>
        <div className="payment-title">{title}</div>
        <div className="payment-due">{dueIn}</div>
      </div>
      <div className="payment-amount">{amount}</div>
    </div>
  );
}

export default PaymentItem;
