import React from 'react';
import './WalletActions.css';

const WalletActions = ({ actions }) => {
  return (
    <div className="wallet-actions">
      {actions.map((action, index) => (
        <button key={index} className="action-button">
          <span className="action-icon">{action.icon}</span>
          <span className="action-label">{action.label}</span>
        </button>
      ))}
    </div>
  );
};

export default WalletActions;