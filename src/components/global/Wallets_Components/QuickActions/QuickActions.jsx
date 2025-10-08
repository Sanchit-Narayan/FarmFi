import React from 'react';
import './QuickActions.css';

const QuickActions = () => {
  const actions = [
    { icon: '➕', label: 'Add Money' },
    { icon: '💸', label: 'Withdraw' },
    { icon: '📤', label: 'Transfer' },
    { icon: '📋', label: 'Manage Wallets' }
  ];

  return (
    <div className="quick-actions">
      <h3 className="quick-actions-title">Quick Actions</h3>
      <div className="quick-actions-grid">
        {actions.map((action, index) => (
          <button key={index} className="quick-action-button">
            <div className="quick-action-icon">{action.icon}</div>
            <span className="quick-action-label">{action.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuickActions;