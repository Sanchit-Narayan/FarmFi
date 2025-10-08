import React from 'react';
import StatCard from '../StatCard/StatCard';
import './Header.css';

function Header({ userName }) {
  const stats = [
    { icon: '₹', label: 'Active Loans', value: '₹1,87,500' },
    { icon: '📈', label: 'Repayment Rate', value: '98%' },
    { icon: '⭐', label: 'Farm Score', value: '4.8/5' }
  ];

  return (
    <header className="header">
      <div className="header-content">
        <div>
          <h1>Welcome, {userName} !</h1>
          <p className="subtitle">Your farm funding dashboard</p>
        </div>
        <button className="request-loan-btn">
          <span className="plus-icon">+</span>
          Request New Loan
        </button>
      </div>
      
      <div className="stats-grid">
        {stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>
    </header>
  );
}

export default Header;