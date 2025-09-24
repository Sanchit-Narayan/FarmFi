import React from 'react';
import './Payment_admin.css';

const PaymentItem = ({ name, amount, status, avatar, statusIcon, statusColor }) => {
  return (
    <div className="payment-item">
      <div className="payment-left">
        <div className="payment-avatar">{avatar}</div>
        <div>
          <div className="payment-name">{name}</div>
          <div className="payment-details">{amount} - {status}</div>
        </div>
      </div>
      <div
        className="payment-status"
        style={{ backgroundColor: statusColor }}
      >
        {statusIcon}
      </div>
    </div>
  );
};

const Payments = () => {
  const overduePayments = [
    {
      name: 'Michael Chen',
      amount: '$850',
      status: '15 days overdue',
      avatar: '👨',
      statusIcon: '⚠️',
      statusColor: '#ef4444'
    },
    {
      name: 'Ahmed Hassan',
      amount: '$1,200',
      status: '5 days overdue',
      avatar: '👨',
      statusIcon: '⚠️',
      statusColor: '#f59e0b'
    }
  ];

  const recentPayments = [
    {
      name: 'Sarah Johnson',
      amount: '$500',
      status: 'Paid today',
      avatar: '👩',
      statusIcon: '✓',
      statusColor: '#10b981'
    },
    {
      name: 'Ana Garcia',
      amount: '$750',
      status: 'Paid yesterday',
      avatar: '👩',
      statusIcon: '✓',
      statusColor: '#10b981'
    }
  ];

  return (
    <div className="payments-container">
      <div className="payment-card">
        <div className="payment-header">
          <h3>Overdue Payments</h3>
        </div>
        <div className="payment-body">
          {overduePayments.map((payment, index) => (
            <PaymentItem
              key={index}
              name={payment.name}
              amount={payment.amount}
              status={payment.status}
              avatar={payment.avatar}
              statusIcon={payment.statusIcon}
              statusColor={payment.statusColor}
            />
          ))}
        </div>
      </div>

      <div className="payment-card">
        <div className="payment-header">
          <h3>Recent Repayments</h3>
        </div>
        <div className="payment-body">
          {recentPayments.map((payment, index) => (
            <PaymentItem
              key={index}
              name={payment.name}
              amount={payment.amount}
              status={payment.status}
              avatar={payment.avatar}
              statusIcon={payment.statusIcon}
              statusColor={payment.statusColor}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Payments;
