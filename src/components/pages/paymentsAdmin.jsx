import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, Empty, PageHead, Skeleton, Stat, StatusBadge } from '../ui';
import api, { errorMessage } from '../../api/client';
import { formatDate, formatINR } from '../../utils/format';
import '../admin/admin.css';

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

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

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
      const { data: res } = await api.get('/payments', { params: status === 'all' ? {} : { status } });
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
  const waiting = !s;

  return (
    <AppShell>
      <div className="page">
        <PageHead
          eyebrow="Admin"
          title="Payments"
          sub="Every funded loan is repaid in installments from the farmer’s wallet to the lender’s. Unpaid installments past their due date are flagged overdue automatically."
        />

        {error && (
          <Alert tone="error" action={<button type="button" className="btn btn-secondary btn-sm" onClick={() => load(filter)}>Retry</button>}>
            {error}
          </Alert>
        )}

        <div className="stat-row">
          <Stat label="Overdue" tone={s?.byStatus.Overdue.count ? 'alert' : undefined} loading={waiting}
            value={s && formatINR(s.byStatus.Overdue.amount)} note={s && plural(s.byStatus.Overdue.count, 'installment')} />
          <Stat label="Due in the next 30 days" loading={waiting}
            value={s && formatINR(s.dueNext30Days.amount)} note={s && plural(s.dueNext30Days.count, 'installment')} />
          <Stat label="Collected this month" tone="accent" loading={waiting}
            value={s && formatINR(s.collectedThisMonth.amount)} note={s && plural(s.collectedThisMonth.count, 'payment')} />
          <Stat label="Collected all time" loading={waiting}
            value={s && formatINR(s.byStatus.Paid.amount)} note={s && `${formatINR(s.byStatus.Pending.amount)} still scheduled`} />
        </div>

        <div className="toolbar">
          <div className="chips" role="tablist" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button key={f.key} type="button" role="tab" aria-selected={filter === f.key}
                className={`chip ${filter === f.key ? 'is-active' : ''}`} onClick={() => setFilter(f.key)}>
                {f.label}
                {s && f.key !== 'all' && <span className="chip-count">{s.byStatus[f.key].count}</span>}
              </button>
            ))}
          </div>
          <label className="ledger-search toolbar-end">
            <Search size={16} aria-hidden="true" />
            <input type="search" className="input" placeholder="Farmer, lender or loan" aria-label="Search payments"
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>

        {loading ? (
          <div className="card"><Skeleton height={160} /></div>
        ) : visible.length === 0 ? (
          <Empty title="No installments here" />
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Farmer</th>
                  <th>Loan</th>
                  <th>Lender</th>
                  <th className="amount">Installment</th>
                  <th>Due</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((p) => (
                  <tr key={p._id} className={p.status === 'Overdue' ? 'is-alert' : ''}>
                    <td>
                      <div className="cell-main">{p.farmerId?.fullName || 'Unknown farmer'}</div>
                      {p.farmerId?.phone && <div className="cell-sub">{p.farmerId.phone}</div>}
                    </td>
                    <td>
                      <div className="cell-main num">{p.loanId?.loanId || '–'}</div>
                      <div className="cell-sub">{p.loanId?.purpose}</div>
                    </td>
                    <td>{p.loanId?.lenderId?.fullName || '–'}</td>
                    <td className="amount num">
                      <div className="cell-main">{formatINR(p.amount)}</div>
                      <div className="cell-sub">#{p.installmentNumber || '–'}</div>
                    </td>
                    <td className="num nowrap">{formatDate(p.dueDate)}</td>
                    <td>
                      <StatusBadge status={p.status} />
                      <div className="cell-sub">{dueText(p)}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default PaymentsAdmin;
