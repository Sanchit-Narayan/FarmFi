import React, { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Search } from 'lucide-react';
import { Empty, Skeleton } from '../ui';
import { formatINR } from '../../utils/format';
import { isIncoming } from '../../utils/transactions';

const PAGE_SIZE = 10;

const TABS = [
  { key: 'all', label: 'All', types: null },
  { key: 'wallet', label: 'Deposits & withdrawals', types: ['Deposit', 'Withdrawal'] },
  { key: 'loans', label: 'Loans', types: ['Investment', 'Disbursement'] },
  { key: 'repayments', label: 'Repayments', types: ['Repayment', 'Repayment Received'] },
];

const formatDateTime = (date) =>
  new Date(date).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** Searchable, filterable wallet ledger. */
export default function Ledger({ transactions = [], loading }) {
  const [tab, setTab] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const types = TABS.find((t) => t.key === tab)?.types;
    const q = search.trim().toLowerCase();
    return transactions.filter(
      (tx) =>
        (!types || types.includes(tx.type)) &&
        (!q || [tx.type, tx.note, tx.transactionRef, tx.loanId?.loanId].filter(Boolean).some((v) => v.toLowerCase().includes(q)))
    );
  }, [transactions, tab, search]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <section className="section">
      <div className="section-head">
        <h2 className="section-title">Ledger</h2>
        <label className="ledger-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            className="input"
            placeholder="Search by loan, note or reference"
            aria-label="Search transactions"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          />
        </label>
      </div>

      <div className="chips" role="tablist" aria-label="Filter transactions">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key}
            className={`chip ${tab === t.key ? 'is-active' : ''}`} onClick={() => { setTab(t.key); setPage(1); }}>
            {t.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card"><Skeleton height={18} /><div style={{ height: 10 }} /><Skeleton height={18} /><div style={{ height: 10 }} /><Skeleton height={18} /></div>
      ) : visible.length === 0 ? (
        <Empty title={transactions.length === 0 ? 'No money has moved yet' : 'Nothing matches'}>
          {transactions.length === 0 ? 'Add money to get started. Every deposit, loan and repayment will be listed here.' : 'Try another filter or search.'}
        </Empty>
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>What</th>
                <th className="amount">Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((tx) => {
                const incoming = isIncoming(tx);
                const Icon = incoming ? ArrowDownLeft : ArrowUpRight;
                return (
                  <tr key={tx._id}>
                    <td className="num nowrap">{formatDateTime(tx.date || tx.createdAt)}</td>
                    <td>
                      <div className="ledger-what">
                        <span className={`ledger-icon ${incoming ? 'is-in' : 'is-out'}`}><Icon size={15} aria-hidden="true" /></span>
                        <div>
                          <div className="cell-main">{tx.type}</div>
                          <div className="cell-sub">{tx.note || tx.transactionRef || '–'}</div>
                        </div>
                      </div>
                    </td>
                    <td className={`amount num ${incoming ? 'positive' : 'negative'}`}>
                      {incoming ? '+' : '−'}{formatINR(tx.amount)}
                    </td>
                    <td>
                      <span className={`badge ${tx.status === 'Success' ? 'badge-green' : tx.status === 'Failed' ? 'badge-red' : 'badge-blue'}`}>
                        {tx.status === 'Success' ? 'Done' : tx.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {filtered.length > PAGE_SIZE && (
        <div className="pager">
          <span className="caption">
            {(current - 1) * PAGE_SIZE + 1}–{Math.min(current * PAGE_SIZE, filtered.length)} of {filtered.length}
          </span>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPage(current - 1)} disabled={current === 1}>Previous</button>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setPage(current + 1)} disabled={current === pages}>Next</button>
          </div>
        </div>
      )}
    </section>
  );
}
