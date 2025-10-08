import React from 'react';
import './WalletCard.css';

const WalletCard = ({ type, balance, currency, color, icon }) => {
  return (
    <div className={`wallet-card ${color}`}>
      <div className="wallet-header">
        <div>
          <div className="wallet-type">{type}</div>
          <div className="wallet-balance-label">Available Balance</div>
          <div className="wallet-balance">
            {currency} {balance.toFixed(2)}
          </div>
        </div>
        <div className="wallet-icon-container">
          <div className="wallet-icon">{icon}</div>
        </div>
      </div>
    </div>
  );
};

export default WalletCard;