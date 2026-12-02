import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Sidebar from '../global/Admin_Components/sidebar_admin';
import api, { errorMessage } from '../../api/client';
import { formatDate, formatINR } from '../../utils/format';
import './paymentsAdmin.css';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'Overdue', label: 'Overdue' },
  { key: 'Pending', label: 'Upcoming' },
  { key: 'Paid', label: 'Paid' },
];

const DAY = 24 * 60 * 60 * 1000;

const dueText = (p) => {
  if (p.status === 'Paid') return `Paid ${formatDate(p.paidAt)}`;
  const days = Math.round((new Date(p.dueDate) - Date.now()) / DAY);
  if (days < 0) return `${-days} day${days === -1 ? '' : 's'} overdue`;
  if (days === 0) return 'Due today';
  return `Due in ${days} day${days === 1 ? '' : 's'}`;
};

const SummaryCard = ({ title, value, note, tone }) => (
  <div className={`pa-card ${tone || ''}`}>
    <div className="pa-card-title">{title}</div>
    <div className="pa-card-value">{value}</div>
    <div className="pa-card-note">{note}</div>
  </div>
);

const PaymentsAdmin = () => {
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [data, setData] = useState({ payments: [], summary: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async (status) => {
    setLoading(true);
    setError('');
    try {
      const { data: res } = await api.get('/payments', {
        params: status === 'all' ? {} : { status },
      });
      setData({ payments: res.payments, summary: res.summary });
    } catch (err) {
      setError(errorMessage(err, 'Could not load payments.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(filter);
  }, [filter, load]);

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data.payments;
    return data.payments.filter((p) =>
      [p.farmerId?.fullName, p.loanId?.loanId, p.loanId?.purpose, p.loanId?.lenderId?.fullName]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q))
    );
  }, [data.payments, search]);

  const s = data.summary;

  return (
    <div className="pa-page">
      <Sidebar />
      <main className="pa-content admin-main">
        <h1 className="pa-title">Payments</h1>
        <p className="pa-subtitle">
          Every funded loan is repaid in monthly installments from the farmer&apos;s wallet to the lender&apos;s.
          Unpaid installments past their due date are flagged overdue automatically.
        </p>

        {error && (
          <div className="pa-error" role="alert">
            {error} <button onClick={() => load(filter)}>Retry</button>
          </div>
        )}

        <div className="pa-cards">
          <SummaryCard
            title="Overdue"
            value={s ? formatINR(s.byStatus.Overdue.amount) : '…'}
            note={s ? `${s.byStatus.Overdue.count} installment(s)` : ''}
            tone={s?.byStatus.Overdue.count ? 'danger' : ''}
          />
          <SummaryCard
            title="Due in next 30 days"
            value={s ? formatINR(s.dueNext30Days.amount) : '…'}
            note={s ? `${s.dueNext30Days.count} installment(s)` : ''}
            tone="warning"
          />
          <SummaryCard
            title="Collected this month"
            value={s ? formatINR(s.collectedThisMonth.amount) : '…'}
            note={s ? `${s.collectedThisMonth.count} payment(s)` : ''}
            tone="success"
          />
          <SummaryCard
            title="Collected all time"
            value={s ? formatINR(s.byStatus.Paid.amount) : '…'}
            note={s ? `${s.byStatus.Paid.count} payment(s), ${formatINR(s.byStatus.Pending.amount)} still scheduled` : ''}
          />
        </div>

        <div className="pa-table-card">
          <div className="pa-controls">
            <div className="pa-filters" role="tablist">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  role="tab"
                  aria-selected={filter === f.key}
                  className={filter === f.key ? 'active' : ''}
                  onClick={() => setFilter(f.key)}
                >
                  {f.label}
                  {s && f.key !== 'all' && <span className="pa-count">{s.byStatus[f.key].count}</span>}
                </button>
              ))}
            </div>
            <input
              type="search"
              className="pa-search"
              placeholder="Search farmer, lender or loan…"
              aria-label="Search payments"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          {loading ? (
            <p className="pa-empty">Loading payments…</p>
          ) : visible.length === 0 ? (
            <p className="pa-empty">No installments here.</p>
          ) : (
            <div className="pa-table-wrap">
              <table className="pa-table">
                <thead>
                  <tr>
                    <th>Farmer</th>
                    <th>Loan</th>
                    <th>Lender</th>
                    <th>Installment</th>
                    <th>Amount</th>
                    <th>Due date</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((p) => (
                    <tr key={p._id} className={p.status === 'Overdue' ? 'is-overdue' : ''}>
                      <td>
                        <div className="pa-strong">{p.farmerId?.fullName || 'Unknown farmer'}</div>
                        {p.farmerId?.phone && <div className="pa-muted">{p.farmerId.phone}</div>}
                      </td>
                      <td>
                        <div className="pa-strong">{p.loanId?.loanId || '–'}</div>
                        <div className="pa-muted">{p.loanId?.purpose}</div>
                      </td>
                      <td>{p.loanId?.lenderId?.fullName || '–'}</td>
                      <td>#{p.installmentNumber || '–'}</td>
                      <td className="pa-strong">{formatINR(p.amount)}</td>
                      <td>{formatDate(p.dueDate)}</td>
                      <td>
                        <span className={`pa-badge ${p.status.toLowerCase()}`}>{p.status}</span>
                        <div className="pa-muted">{dueText(p)}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default PaymentsAdmin;
