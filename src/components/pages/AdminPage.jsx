import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, Empty, PageHead, Skeleton, Stat, StatusBadge } from '../ui';
import api, { errorMessage } from '../../api/client';
import { formatINR } from '../../utils/format';
import '../admin/admin.css';

const DAY = 24 * 60 * 60 * 1000;
const daysSince = (date) => Math.max(0, Math.floor((Date.now() - new Date(date)) / DAY));
const ago = (date) => {
  if (!date) return '';
  const d = daysSince(date);
  return d === 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`;
};

const Panel = ({ title, to, linkText, children }) => (
  <section className="card panel">
    <div className="card-head">
      <h2 className="card-title">{title}</h2>
      {to && <Link to={to} className="link-arrow">{linkText} →</Link>}
    </div>
    {children}
  </section>
);

const AdminPage = () => {
  const [dashboard, setDashboard] = useState(null);
  const [pendingKyc, setPendingKyc] = useState([]);
  const [recentLoans, setRecentLoans] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/dashboard/admin'),
      api.get('/kyc/reviews', { params: { status: 'Pending' } }),
      api.get('/loans'),
      api.get('/payments'),
    ])
      .then(([dash, kyc, loans, pays]) => {
        setDashboard(dash.data.dashboard);
        setPendingKyc(kyc.data.reviews);
        setRecentLoans(loans.data.loans);
        setPayments(pays.data.payments);
      })
      .catch((err) => setError(errorMessage(err, 'Could not load the admin dashboard.')))
      .finally(() => setLoading(false));
  }, []);

  const d = dashboard || {};
  const overdue = payments
    .filter((p) => p.status === 'Overdue')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
    .slice(0, 5);
  const recentPaid = payments
    .filter((p) => p.status === 'Paid')
    .sort((a, b) => new Date(b.paidAt) - new Date(a.paidAt))
    .slice(0, 5);
  const toDo = (d.pendingKyc || 0) + (d.pendingLoans || 0);

  return (
    <AppShell>
      <div className="page">
        <PageHead
          eyebrow="Admin"
          title="Overview"
          sub={loading ? 'Loading…' : toDo ? `${toDo} item${toDo === 1 ? '' : 's'} waiting for your review.` : 'Your review queue is clear.'}
        />

        {error && <Alert tone="error">{error}</Alert>}

        <div className="stat-row">
          <Stat label="Lent through FarmFi" tone="accent" value={formatINR(d.totalDisbursed)} loading={loading} />
          <Stat label="Still owed" value={formatINR(d.totalOutstanding)} loading={loading} />
          <Stat label="Farmers" value={d.totalFarmers ?? '–'} loading={loading} />
          <Stat
            label="Overdue"
            tone={d.overduePayments ? 'alert' : undefined}
            value={formatINR(d.overdueAmount)}
            note={d.overduePayments ? `${d.overduePayments} installment${d.overduePayments === 1 ? '' : 's'}` : 'Nothing late'}
            loading={loading}
          />
        </div>

        <div className="queue">
          <Link to="/kyc-reviews" className="queue-item">
            <span className="queue-n num">{loading ? '–' : d.pendingKyc ?? 0}</span>
            <span>KYC submissions to check</span>
          </Link>
          <Link to="/loan-requests" className="queue-item">
            <span className="queue-n num">{loading ? '–' : d.pendingLoans ?? 0}</span>
            <span>Loan requests to review</span>
          </Link>
          <Link to="/loan-requests" className="queue-item">
            <span className="queue-n num">{loading ? '–' : d.approvedLoans ?? 0}</span>
            <span>Approved, waiting for a lender</span>
          </Link>
        </div>

        <div className="panels">
          <Panel title="KYC waiting" to="/kyc-reviews" linkText="Review">
            {loading ? <Skeleton height={100} /> : pendingKyc.length === 0 ? (
              <Empty>No submissions waiting.</Empty>
            ) : (
              <ul className="rows">
                {pendingKyc.slice(0, 5).map((item) => (
                  <li key={item.farmerId}>
                    <div style={{ minWidth: 0 }}>
                      <div className="cell-main">{item.fullName}</div>
                      <div className="cell-sub">
                        {[item.farmDetails?.farmType, item.farmDetails?.location?.state].filter(Boolean).join(' · ')}
                        {' · '}{item.documents.length} docs · {ago(item.submittedAt)}
                      </div>
                    </div>
                    <StatusBadge status="Pending" />
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Latest loan requests" to="/loan-requests" linkText="All requests">
            {loading ? <Skeleton height={100} /> : recentLoans.length === 0 ? (
              <Empty>No loan applications yet.</Empty>
            ) : (
              <ul className="rows">
                {recentLoans.slice(0, 5).map((l) => (
                  <li key={l._id}>
                    <div style={{ minWidth: 0 }}>
                      <div className="cell-main">{l.farmerId?.fullName || 'Unknown'} · <span className="num">{formatINR(l.amount)}</span></div>
                      <div className="cell-sub">{l.purpose}</div>
                    </div>
                    <StatusBadge status={l.status} />
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          <Panel title="Overdue installments" to="/payments-admin" linkText="Payments">
            {loading ? <Skeleton height={100} /> : overdue.length === 0 ? (
              <Empty>Nothing overdue.</Empty>
            ) : (
              <ul className="rows">
                {overdue.map((p) => {
                  const late = daysSince(p.dueDate);
                  return (
                    <li key={p._id}>
                      <AlertTriangle size={18} className="negative" aria-hidden="true" />
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div className="cell-main">{p.farmerId?.fullName || 'Unknown farmer'}</div>
                        <div className="cell-sub">{p.loanId?.loanId} · {late} day{late === 1 ? '' : 's'} late</div>
                      </div>
                      <span className="num negative">{formatINR(p.amount)}</span>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title="Recent repayments" to="/payments-admin" linkText="Payments">
            {loading ? <Skeleton height={100} /> : recentPaid.length === 0 ? (
              <Empty>No repayments yet.</Empty>
            ) : (
              <ul className="rows">
                {recentPaid.map((p) => (
                  <li key={p._id}>
                    <CheckCircle2 size={18} className="positive" aria-hidden="true" />
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div className="cell-main">{p.farmerId?.fullName || 'Unknown farmer'}</div>
                      <div className="cell-sub">{p.loanId?.loanId} · paid {ago(p.paidAt)}</div>
                    </div>
                    <span className="num positive">{formatINR(p.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </AppShell>
  );
};

export default AdminPage;
