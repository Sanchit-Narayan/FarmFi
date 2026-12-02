import React from 'react';
import { formatINR } from '../../../../utils/format';
import './WalletCard.css';

const WalletCard = ({ type, balance, color = 'blue', icon, label = 'Available Balance', loading }) => (
  <div className={`wallet-card ${color}`}>
    <div className="wallet-header">
      <div>
        <div className="wallet-type">{type}</div>
        <div className="wallet-balance-label">{label}</div>
        <div className="wallet-balance" data-testid="wallet-balance">
          {loading ? '…' : formatINR(balance)}
        </div>
      </div>
      <div className="wallet-icon-container">
        <div className="wallet-icon">{icon}</div>
      </div>
    </div>
  </div>
);

export default WalletCard;
