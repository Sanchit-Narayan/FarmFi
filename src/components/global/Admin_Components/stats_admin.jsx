import React from 'react';
import './stats_admin.css';

const StatsCard = ({ title, value, icon, iconBg }) => {
  return (
    <div className="stat-card">
      <div className="stats-card-header">
        <div>
          <div className="stats-title">{title}</div>
          <div className="stats-value">{value}</div>
        </div>
        <div
          className="stats-icon"
          style={{ backgroundColor: iconBg }}
        >
          {icon}
        </div>
      </div>

      <div className="stats-change">
        {/* <span
          className={
            changeType === 'up'
              ? 'change-up'
              : changeType === 'down'
              ? 'change-down'
              : 'change-attention'
          }
        >
          {changeType === 'up'
            ? '↗'
            : changeType === 'down'
            ? '↘'
            : '⚠'}{' '}
          {change}
        </span> */}
        {/* <span className="change-label">from last month</span> */}
      </div>
    </div>
  );
};

const formatINR = (n) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

const Stats = ({ dashboard }) => {
  const d = dashboard || {};
  const statsData = [
    { title: 'Total Funded', value: formatINR(d.totalDisbursed), icon: '💰', iconBg: '#dcfce7' },
    { title: 'Farmers', value: d.totalFarmers ?? '–', icon: '👥', iconBg: '#dbeafe' },
    { title: 'Pending KYC', value: d.pendingKyc ?? '–', icon: '⚠️', iconBg: '#fef3c7' },
    { title: 'Loans to Review', value: d.pendingLoans ?? '–', icon: '📋', iconBg: '#fef3c7' },
    { title: 'Awaiting Funding', value: d.approvedLoans ?? '–', icon: '⏳', iconBg: '#dbeafe' },
    { title: 'Outstanding', value: formatINR(d.totalOutstanding), icon: '📈', iconBg: '#dcfce7' },
    { title: 'Overdue', value: d.overduePayments ? `${formatINR(d.overdueAmount)} (${d.overduePayments})` : '₹0', icon: '🚨', iconBg: '#fee2e2' },
  ];

  return (
    <div className="stats-container">
      {statsData.map((stat, index) => (
        <StatsCard
          key={index}
          title={stat.title}
          value={stat.value}
          icon={stat.icon}
          iconBg={stat.iconBg}
        />
      ))}
    </div>
  );
};

export default Stats;
