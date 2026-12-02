import React, { useCallback, useEffect, useState } from 'react';
import { Check, Search, X } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, Empty, PageHead, Progress, Skeleton, Stat, StatusBadge } from '../ui';
import { ScoreBadge } from '../ui/CreditScore';
import { planLabel } from '../../utils/schedule';
import api, { errorMessage } from '../../api/client';
import { formatINR } from '../../utils/format';
import '../admin/admin.css';

const timeAgo = (date) => {
  if (!date) return '';
  const hours = Math.floor((Date.now() - new Date(date)) / 3600000);
  if (hours < 1) return 'just now';
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? '' : 's'} ago`;
  return new Date(date).toLocaleDateString('en-IN');
};

const RequestCard = ({ loan, busy, onApprove, onReject }) => {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const farmer = loan.farmerId || {};
  const farm = farmer.farmDetails || {};
  const canDecide = loan.status === 'Pending';
  const canReject = loan.status === 'Pending' || loan.status === 'Approved';

  return (
    <article className="card request">
      <div className="request-main">
        <div className="kyc-card-top">
          <div style={{ minWidth: 0 }}>
            <div className="caption num">{loan.loanId} · {timeAgo(loan.createdAt)}</div>
            <h3 className="kyc-card-name">{loan.purpose}</h3>
            <div className="caption">
              {farmer.fullName || 'Unknown farmer'}
              {[farm.farmType, farm.location?.state].filter(Boolean).map((v) => ` · ${v}`).join('')}
              {farmer.kycStatus && farmer.kycStatus !== 'Verified' && (
                <span className="negative"> · KYC {farmer.kycStatus.toLowerCase()}</span>
              )}
            </div>
          </div>
          <div className="request-badges">
            <StatusBadge status={loan.status} />
            <ScoreBadge score={loan.creditScore} />
          </div>
        </div>

        <dl className="request-terms">
          <div><dt>Amount</dt><dd className="num">{formatINR(loan.amount)}</dd></div>
          <div><dt>Term</dt><dd className="num">{loan.durationMonths} months</dd></div>
          <div><dt>Rate</dt><dd className="num">{loan.interestRate}%</dd></div>
          <div><dt>Repays</dt><dd className="num">{loan.totalRepayable ? formatINR(loan.totalRepayable) : "–"}</dd></div>
        </dl>
        <p className="caption" style={{ margin: 0 }}>{planLabel(loan)}</p>

        {loan.status === 'Approved' && (
          <div className="offer-raised">
            <Progress value={((loan.fundedAmount || 0) / loan.amount) * 100} />
            <div className="offer-raised-text caption">
              <span className="num">{formatINR(loan.fundedAmount || 0)} raised from {loan.lenderCount || 0} lender{loan.lenderCount === 1 ? '' : 's'}</span>
              <span className="num">{formatINR(loan.amount - (loan.fundedAmount || 0))} to go</span>
            </div>
          </div>
        )}

        {(loan.lenderId?.fullName || loan.status === 'Approved' || loan.rejectionReason) && (
          <p className="caption" style={{ margin: 0 }}>
            {loan.status !== 'Approved' && loan.lenderId?.fullName &&
              `Funded by ${loan.lenderId.fullName}${loan.lenderCount > 1 ? ` and ${loan.lenderCount - 1} more` : ''}`}
            {loan.status === 'Approved' && (loan.fundedAmount ? 'Rejecting now refunds every lender.' : 'Approved. Waiting for lenders.')}
            {loan.rejectionReason && `Reason: ${loan.rejectionReason}`}
          </p>
        )}

        {rejecting ? (
          <div className="reject-box">
            <input
              className="input"
              placeholder="Reason (the farmer sees this)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              aria-label="Rejection reason"
            />
            <div className="review-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setRejecting(false)} disabled={busy}>Cancel</button>
              <button type="button" className="btn btn-danger" disabled={busy || !reason.trim()} onClick={() => onReject(loan._id, reason.trim())}>
                Confirm reject
              </button>
            </div>
          </div>
        ) : (
          canReject && (
            <div className="review-actions">
              {canDecide && (
                <button type="button" className="btn btn-primary" disabled={busy} onClick={() => onApprove(loan._id)}>
                  <Check size={16} aria-hidden="true" /> Approve
                </button>
              )}
              <button type="button" className="btn btn-secondary" disabled={busy} onClick={() => setRejecting(true)}>
                <X size={16} aria-hidden="true" /> Reject
              </button>
            </div>
          )
        )}
      </div>
    </article>
  );
};

const STATUS_OPTIONS = ['Pending', 'Approved', 'Active', 'Completed', 'Rejected', 'all'];

const LoanRequests = () => {
  const [status, setStatus] = useState('Pending');
  const [search, setSearch] = useState('');
  const [loans, setLoans] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const load = useCallback(async (filter) => {
    setLoading(true);
    try {
      const { data } = await api.get('/loans', { params: { status: filter } });
      setLoans(data.loans);
      setCounts(data.counts);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not load loan requests.') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(status);
  }, [status, load]);

  const act = async (loanId, action, reason) => {
    setBusyId(loanId);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.patch(`/loans/${loanId}/${action}`, reason ? { reason } : {});
      setMessage({ type: 'success', text: data.message });
      await load(status);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not update this loan.') });
    } finally {
      setBusyId(null);
    }
  };

  const count = (s) => counts[s]?.count || 0;
  const totalRequests = Object.values(counts).reduce((a, c) => a + c.count, 0);
  const totalFunded = ['Active', 'Completed'].reduce((a, s) => a + (counts[s]?.amount || 0), 0);
  const term = search.trim().toLowerCase();
  const visible = term
    ? loans.filter((l) =>
        [l.farmerId?.fullName, l.farmerId?.farmDetails?.farmType, l.purpose, l.loanId]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(term))
      )
    : loans;

  return (
    <AppShell>
      <div className="page">
        <PageHead eyebrow="Admin" title="Loan requests" sub="Approve a request to list it for lenders, or reject it with a reason." />

        <div className="stat-row">
          <Stat label="Waiting for you" tone={count('Pending') ? 'accent' : undefined} value={count('Pending')}
            note={count('Pending') ? 'Needs a decision' : 'All caught up'} />
          <Stat label="Waiting for a lender" value={count('Approved')} />
          <Stat label="Funded so far" value={formatINR(totalFunded)} note={`${count('Active')} active · ${count('Completed')} repaid`} />
          <Stat label="All requests" value={totalRequests} note={`${count('Rejected')} rejected`} />
        </div>

        {message.text && <Alert tone={message.type}>{message.text}</Alert>}

        <div className="toolbar">
          <div className="chips" role="tablist" aria-label="Filter by status">
            {STATUS_OPTIONS.map((s) => (
              <button key={s} type="button" role="tab" aria-selected={status === s}
                className={`chip ${status === s ? 'is-active' : ''}`} onClick={() => setStatus(s)}>
                {s === 'all' ? 'All' : s} <span className="chip-count">{s === 'all' ? totalRequests : count(s)}</span>
              </button>
            ))}
          </div>
          <label className="ledger-search toolbar-end">
            <Search size={16} aria-hidden="true" />
            <input type="search" className="input" placeholder="Farmer, purpose or loan ID" aria-label="Search loans"
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>

        {loading ? (
          <div className="card"><Skeleton height={120} /></div>
        ) : visible.length === 0 ? (
          <Empty title={status === 'Pending' && !term ? 'No requests waiting for review' : 'No loans here'} />
        ) : (
          <div className="stack">
            {visible.map((loan) => (
              <RequestCard
                key={loan._id}
                loan={loan}
                busy={busyId === loan._id}
                onApprove={(id) => act(id, 'approve')}
                onReject={(id, reason) => act(id, 'reject', reason)}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default LoanRequests;
