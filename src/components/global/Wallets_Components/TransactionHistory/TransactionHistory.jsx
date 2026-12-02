import React, { useMemo, useState } from 'react';
import TransactionTable from '../TransactionTable/TransactionTable';
import './TransactionHistory.css';

const PAGE_SIZE = 10;

const TABS = [
  { key: 'all', label: 'All', types: null },
  { key: 'wallet', label: 'Deposits & withdrawals', types: ['Deposit', 'Withdrawal'] },
  { key: 'loans', label: 'Loans', types: ['Investment', 'Disbursement'] },
  { key: 'repayments', label: 'Repayments', types: ['Repayment', 'Repayment Received'] },
];

const TransactionHistory = ({ transactions = [], loading }) => {
  const [activeTab, setActiveTab] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const types = TABS.find((t) => t.key === activeTab)?.types;
    const q = search.trim().toLowerCase();
    return transactions.filter(
      (tx) =>
        (!types || types.includes(tx.type)) &&
        (!q ||
          [tx.type, tx.note, tx.transactionRef, tx.loanId?.loanId]
            .filter(Boolean)
            .some((v) => v.toLowerCase().includes(q)))
    );
  }, [transactions, activeTab, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  const pickTab = (key) => {
    setActiveTab(key);
    setPage(1);
  };

  return (
    <div className="transaction-history">
      <div className="transaction-header">
        <h2 className="transaction-title">Transaction History</h2>
        <div className="transaction-controls">
          <div className="search-container">
            <input
              type="search"
              placeholder="Search transactions…"
              aria-label="Search transactions"
              className="search-input"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
      </div>

      <div className="transaction-tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => pickTab(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="transaction-empty">Loading transactions…</p>
      ) : visible.length === 0 ? (
        <p className="transaction-empty">
          {transactions.length === 0 ? 'No transactions yet. Add money to get started.' : 'No transactions match.'}
        </p>
      ) : (
        <TransactionTable transactions={visible} />
      )}

      {filtered.length > PAGE_SIZE && (
        <div className="pagination">
          <span className="pagination-info">
            Showing {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div className="pagination-controls">
            <button className="pagination-button" onClick={() => setPage(current - 1)} disabled={current === 1}>
              Previous
            </button>
            <button className="pagination-button" onClick={() => setPage(current + 1)} disabled={current === pages}>
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default TransactionHistory;
