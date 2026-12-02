import React, { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Check, FileText, MapPin, Phone, Search, X } from 'lucide-react';
import AppShell from '../ui/AppShell';
import { Alert, Empty, PageHead, Skeleton, Stat, StatusBadge } from '../ui';
import api, { errorMessage } from '../../api/client';
import '../admin/admin.css';

const initials = (name = '') =>
  name.split(' ').filter(Boolean).map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

const timeAgo = (date) => {
  if (!date) return 'not yet';
  const days = Math.floor((Date.now() - new Date(date)) / 86400000);
  if (days < 1) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  return new Date(date).toLocaleDateString('en-IN');
};

const ReviewCard = ({ review, busy, onVerify, onReject }) => {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const farm = review.farmDetails || {};
  const place = [farm.location?.city, farm.location?.state].filter(Boolean).join(', ');

  return (
    <article className="card kyc-card">
      <div className="offer-avatar" aria-hidden="true">{initials(review.fullName)}</div>
      <div className="kyc-card-body">
        <div className="kyc-card-top">
          <div style={{ minWidth: 0 }}>
            <h3 className="kyc-card-name">{review.fullName}</h3>
            <div className="caption">
              {[farm.farmName, farm.farmType, farm.farmSize && `${farm.farmSize} acres`].filter(Boolean).join(' · ') ||
                'Farm details not filled in'}
            </div>
          </div>
          <StatusBadge status={review.kycStatus} />
        </div>

        <div className="kyc-meta caption">
          {place && <span><MapPin size={14} aria-hidden="true" /> {place}</span>}
          <span><CalendarDays size={14} aria-hidden="true" /> Submitted {timeAgo(review.submittedAt)}</span>
          {review.phone && <span><Phone size={14} aria-hidden="true" /> {review.phone}</span>}
        </div>

        <div className="chips">
          {review.documents.map((doc) => (
            <a key={doc._id} className="chip" href={doc.fileUrl} target="_blank" rel="noreferrer">
              <FileText size={14} aria-hidden="true" /> {doc.documentType}
            </a>
          ))}
          {review.missingDocuments.map((type) => (
            <span key={type} className="chip chip-missing">Missing: {type}</span>
          ))}
        </div>

        {review.kycStatus === 'Rejected' && review.rejectionReason && (
          <p className="caption" style={{ margin: 0 }}>Reason given: {review.rejectionReason}</p>
        )}

        {review.kycStatus === 'Pending' &&
          (rejecting ? (
            <div className="reject-box">
              <textarea
                className="input"
                rows={2}
                placeholder="Why is this rejected? The farmer will see this."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                aria-label="Rejection reason"
              />
              <div className="review-actions">
                <button type="button" className="btn btn-ghost" onClick={() => setRejecting(false)} disabled={busy}>Cancel</button>
                <button type="button" className="btn btn-danger" disabled={busy || !reason.trim()}
                  onClick={() => onReject(review.farmerId, reason.trim())}>
                  Confirm reject
                </button>
              </div>
            </div>
          ) : (
            <div className="review-actions">
              <button type="button" className="btn btn-primary" onClick={() => onVerify(review.farmerId)} disabled={busy}>
                <Check size={16} aria-hidden="true" /> Approve
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setRejecting(true)} disabled={busy}>
                <X size={16} aria-hidden="true" /> Reject
              </button>
            </div>
          ))}
      </div>
    </article>
  );
};

const FILTERS = [
  { label: 'Pending', value: 'Pending' },
  { label: 'Verified', value: 'Verified' },
  { label: 'Rejected', value: 'Rejected' },
  { label: 'Not submitted', value: 'Not Submitted' },
  { label: 'All', value: 'all' },
];

const Review = () => {
  const [activeFilter, setActiveFilter] = useState('Pending');
  const [search, setSearch] = useState('');
  const [reviews, setReviews] = useState([]);
  const [counts, setCounts] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState({ type: '', text: '' });

  const load = useCallback(async (status) => {
    setLoading(true);
    try {
      const { data } = await api.get('/kyc/reviews', { params: { status } });
      setReviews(data.reviews);
      setCounts(data.counts);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not load KYC submissions.') });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(activeFilter);
  }, [activeFilter, load]);

  const act = async (farmerId, action, reason) => {
    setBusyId(farmerId);
    setMessage({ type: '', text: '' });
    try {
      const { data } = await api.patch(`/kyc/${farmerId}/${action}`, reason ? { reason } : {});
      setMessage({ type: 'success', text: data.message });
      await load(activeFilter);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not update this KYC.') });
    } finally {
      setBusyId(null);
    }
  };

  const term = search.trim().toLowerCase();
  const visible = term
    ? reviews.filter((r) =>
        [r.fullName, r.username, r.farmDetails?.farmName, r.farmDetails?.farmType]
          .filter(Boolean)
          .some((v) => v.toLowerCase().includes(term))
      )
    : reviews;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const countFor = (v) => (v === 'all' ? total : counts[v] || 0);

  return (
    <AppShell>
      <div className="page">
        <PageHead eyebrow="Admin" title="KYC reviews" sub="Check each farmer’s ID and land papers before they can borrow." />

        <div className="stat-row">
          <Stat label="Waiting for you" tone={counts.Pending ? 'accent' : undefined} value={counts.Pending || 0}
            note={counts.Pending ? 'Oldest first' : 'All caught up'} />
          <Stat label="Verified" value={counts.Verified || 0} />
          <Stat label="Rejected" value={counts.Rejected || 0} />
          <Stat label="Farmers" value={total} />
        </div>

        {message.text && <Alert tone={message.type}>{message.text}</Alert>}

        <div className="toolbar">
          <div className="chips" role="tablist" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button key={f.value} type="button" role="tab" aria-selected={activeFilter === f.value}
                className={`chip ${activeFilter === f.value ? 'is-active' : ''}`} onClick={() => setActiveFilter(f.value)}>
                {f.label} <span className="chip-count">{countFor(f.value)}</span>
              </button>
            ))}
          </div>
          <label className="ledger-search toolbar-end">
            <Search size={16} aria-hidden="true" />
            <input type="search" className="input" placeholder="Search by name or farm" aria-label="Search farmers"
              value={search} onChange={(e) => setSearch(e.target.value)} />
          </label>
        </div>

        {loading ? (
          <div className="card"><Skeleton height={120} /></div>
        ) : visible.length === 0 ? (
          <Empty title={activeFilter === 'Pending' && !term ? 'No KYC submissions waiting' : 'Nothing matches'} />
        ) : (
          <div className="stack">
            {visible.map((review) => (
              <ReviewCard
                key={review.farmerId}
                review={review}
                busy={busyId === review.farmerId}
                onVerify={(id) => act(id, 'verify')}
                onReject={(id, reason) => act(id, 'reject', reason)}
              />
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
};

export default Review;
