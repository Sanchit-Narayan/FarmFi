import React, { useState } from 'react';
import TransactionTable from '../TransactionTable/TransactionTable';
import './TransactionHistory.css';

const TransactionHistory = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);

  const transactions = [
    {
      id: 'TXD2456579',
      dateTime: 'May 16, 2023 • 10:24 AM',
      type: 'Deposit',
      description: 'Bank Transfer',
      amount: 8000.00,
      currency: '₹',
      status: 'Completed'
    },
    {
      id: 'TXD2456577',
      dateTime: 'May 16, 2023 • 3:45 PM',
      type: 'Withdrawal',
      description: 'UPI Transfer',
      amount: -2500.00,
      currency: '₹',
      status: 'Completed'
    },
    {
      id: 'TXD2456575',
      dateTime: 'May 16, 2023 • 8:19 AM',
      type: 'Transfer',
      description: 'To Loan Wallet',
      amount: 3000.00,
      currency: '₹',
      status: 'Completed'
    },
    {
      id: 'TXD2456573',
      dateTime: 'May 8, 2023 • 4:30 PM',
      type: 'Deposit',
      description: 'Bank Transfer',
      amount: 10000.00,
      currency: '₹',
      status: 'Completed'
    },
    {
      id: 'TXD2456574',
      dateTime: 'May 5, 2023 • 11:18 AM',
      type: 'Pending',
      description: 'UPI Transfer',
      amount: 1500.00,
      currency: '₹',
      status: 'Pending'
    }
  ];

  return (
    <div className="transaction-history">
      <div className="transaction-header">
        <h2 className="transaction-title">Transaction History</h2>
        <div className="transaction-controls">
          <div className="search-container">
            <input 
              type="text" 
              placeholder="Search transactions..." 
              className="search-input"
            />
            <span className="search-icon">🔍</span>
          </div>
          <button className="filter-button">
            <span>🔽</span> Filter
          </button>
          <button className="export-button">
            <span>📥</span> Export
          </button>
        </div>
      </div>

      <div className="transaction-tabs">
        <button 
          className={`tab ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
        >
          All Transactions
        </button>
        <button 
          className={`tab ${activeTab === 'deposits' ? 'active' : ''}`}
          onClick={() => setActiveTab('deposits')}
        >
          Deposits
        </button>
        <button 
          className={`tab ${activeTab === 'withdrawals' ? 'active' : ''}`}
          onClick={() => setActiveTab('withdrawals')}
        >
          Withdrawals
        </button>
        <button 
          className={`tab ${activeTab === 'transfers' ? 'active' : ''}`}
          onClick={() => setActiveTab('transfers')}
        >
          Transfers
        </button>
      </div>

      <TransactionTable transactions={transactions} />

      <div className="pagination">
        <span className="pagination-info">Showing 5 of 34 transactions</span>
        <div className="pagination-controls">
          <button 
            className="pagination-button"
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </button>
          <button className="pagination-button active">1</button>
          <button className="pagination-button">2</button>
          <button className="pagination-button">3</button>
          <button 
            className="pagination-button"
            onClick={() => setCurrentPage(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
};

export default TransactionHistory;