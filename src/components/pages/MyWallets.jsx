import React from 'react';
import WalletCard from '../global/Wallets_Components/WalletCard/WalletCard';
import WalletActions from '../global/Wallets_Components/WalletActions/WalletActions';
import TransactionHistory from '../global/Wallets_Components/TransactionHistory/TransactionHistory';
import QuickActions from '../global/Wallets_Components/QuickActions/QuickActions';
import Header_KYC from '/src/components/global/Header_KYC.jsx';
import { Link } from 'react-router-dom';
import './MyWallets.css';

const MyWallets = () => {
  const mainWalletActions = [
    { icon: '➕', label: 'Add' },
    { icon: '💸', label: 'Withdraw' },
    { icon: '📤', label: 'Transfer' }
  ];

  const loanWalletActions = [
    { icon: '➕', label: 'Add' },
    { icon: '💸', label: 'Withdraw' },
    { icon: '📊', label: 'History' }
  ];

  return (
    <main className="my-wallets-page">
      <Header_KYC/>
      <div className="page-container">
       
        
        <div className="page-header">
          <h1 className="page-title">My Wallets</h1>
        </div>

        <div className="wallets-grid">
          <div className="wallet-item">
            <WalletCard
              type="Main Wallet"
              balance={12450.00}
              currency="₹"
              color="blue"
              icon="💼"
            />
            <WalletActions actions={mainWalletActions} />
          </div>

          <div className="wallet-item">
            <WalletCard
              type="Loan Wallet"
              balance={5000.00}
              currency="₹"
              color="green"
              icon="💰"
            />
            <WalletActions actions={loanWalletActions} />
          </div>

          <div className="wallet-item add-wallet">
            <button className="add-wallet-button">
              <div className="add-wallet-icon">➕</div>
              <span className="add-wallet-label">Add New Wallet</span>
              <span className="add-wallet-description">
                Create a new wallet for different purposes
              </span>
            </button>
            <button className="create-wallet-btn">Create Wallet</button>
          </div>
        </div>

        <TransactionHistory />
        <QuickActions />
      </div>
    </main>
  );
};

export default MyWallets;