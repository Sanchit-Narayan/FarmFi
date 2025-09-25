import React from 'react';
import './stats_admin.css';

const StatsCard = ({ title, value, change, changeType, icon, iconBg }) => {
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

const Stats = () => {
  const statsData = [
    {
      title: 'Total Loans',
      value: 'Rs. 847,250',
      change: '+12.5%',
      changeType: 'up',
      icon: '💰',
      iconBg: '#dcfce7',
    },
    {
      title: 'Active Farmers',
      value: '1,247',
      change: '+8.2%',
      changeType: 'up',
      icon: '👥',
      iconBg: '#dbeafe',
    },
    {
      title: 'Pending KYC',
      value: '23',
      change: 'Requires attention',
      changeType: 'attention',
      icon: '⚠️',
      iconBg: '#fef3c7',
    },
    {
      title: 'Repayment Rate',
      value: '94.2%',
      change: '+2.1%',
      changeType: 'up',
      icon: '📈',
      iconBg: '#dcfce7',
    },
  ];

  return (
    <div className="stats-container">
      {statsData.map((stat, index) => (
        <StatsCard
          key={index}
          title={stat.title}
          value={stat.value}
          change={stat.change}
          changeType={stat.changeType}
          icon={stat.icon}
          iconBg={stat.iconBg}
        />
      ))}
    </div>
  );
};

export default Stats;
