import React, { useCallback, useEffect, useState } from 'react';
import Sidebar from '../global/Admin_Components/sidebar_admin';
import api, { errorMessage } from '../../api/client';

// CSS Styles
const styles = `
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', sans-serif;
  background-color: #f5f5f5;
}

/* Header Styles */
.header {
  background: white;
  padding: 16px 32px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 20px;
  font-weight: 600;
  color: #1a1a1a;
}

.logo-icon {
  width: 32px;
  height: 32px;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-weight: bold;
}

.admin-portal {
  color: #666;
  font-size: 14px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notification-icon {
  position: relative;
  cursor: pointer;
}

.notification-icon svg {
  width: 24px;
  height: 24px;
  color: #666;
}

.notification-badge {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ef4444;
  color: white;
  border-radius: 50%;
  width: 18px;
  height: 18px;
  font-size: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.user-profile {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
}

.user-name {
  font-size: 14px;
  color: #1a1a1a;
  font-weight: 500;
}

.dropdown-arrow {
  color: #666;
  font-size: 12px;
}

/* Sidebar Styles */
.sidebar {
  position: fixed;
  left: 0;
  top: 65px;
  width: 240px;
  height: calc(100vh - 65px);
  background: white;
  padding: 24px 0;
  box-shadow: 1px 0 3px rgba(0, 0, 0, 0.05);
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 24px;
  color: #666;
  text-decoration: none;
  font-size: 15px;
  transition: all 0.2s;
  cursor: pointer;
}

.nav-item:hover {
  background: #f9fafb;
}

.nav-item.active {
  color: #10b981;
  background: #f0fdf4;
  border-right: 3px solid #10b981;
  font-weight: 500;
}

.nav-icon {
  font-size: 18px;
}

/* Main Content Styles */
.main-content {
  padding: 32px;
  min-height: calc(100vh - 65px);
}

.page-header {
  margin-bottom: 32px;
}

.page-title {
  font-size: 28px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.page-subtitle {
  color: #666;
  font-size: 14px;
}

/* Stats Cards */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

@media (max-width: 768px) {
  .main-content {
    padding: 16px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .stat-card,
  .filters-section {
    padding: 16px;
  }

  .filters-row,
  .review-card {
    flex-wrap: wrap;
  }

  .search-input {
    flex-basis: 100%;
  }

  .review-card {
    padding: 16px;
    gap: 12px;
  }

  .review-content {
    flex: 1 1 200px;
    min-width: 0;
  }

  .review-actions {
    width: 100%;
  }

  .review-actions .btn {
    flex: 1;
  }
}

.stat-card {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.stat-label {
  font-size: 13px;
  color: #666;
}

.stat-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.stat-icon.green {
  background: #f0fdf4;
  color: #10b981;
}

.stat-icon.orange {
  background: #fff7ed;
  color: #f97316;
}

.stat-icon.blue {
  background: #eff6ff;
  color: #3b82f6;
}

.stat-icon.red {
  background: #fef2f2;
  color: #ef4444;
}

.stat-value {
  font-size: 36px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 8px;
}

.stat-footer {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
}

.stat-change {
  color: #10b981;
  font-weight: 600;
}

.stat-period {
  color: #999;
}

.stat-note {
  color: #999;
  font-size: 13px;
}

/* Filters Section */
.filters-section {
  background: white;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  margin-bottom: 24px;
}

.filters-row {
  display: flex;
  gap: 12px;
  align-items: center;
}

.search-input {
  flex: 1;
  padding: 10px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  outline: none;
}

.search-input::placeholder {
  color: #d1d5db;
}

.filter-btn {
  padding: 10px 20px;
  border: none;
  background: #f9fafb;
  color: #666;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-btn.active {
  background: #10b981;
  color: white;
}

.filter-btn:hover {
  background: #f3f4f6;
}

.filter-btn.active:hover {
  background: #059669;
}

.more-filters-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 20px;
  border: 1px solid #e5e7eb;
  background: white;
  color: #666;
  border-radius: 8px;
  font-size: 14px;
  cursor: pointer;
}

/* Reviews List */
.reviews-list {
  background: white;
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.review-card {
  padding: 24px;
  border-bottom: 1px solid #f3f4f6;
  display: flex;
  align-items: center;
  gap: 20px;
}

.review-card:last-child {
  border-bottom: none;
}

.review-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #e5e7eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
  color: #666;
  flex-shrink: 0;
}

.review-content {
  flex: 1;
}

.review-name {
  font-size: 16px;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 4px;
}

.review-farm {
  font-size: 14px;
  color: #666;
  margin-bottom: 8px;
}

.review-meta {
  display: flex;
  align-items: center;
  gap: 16px;
  font-size: 13px;
  color: #999;
}

.review-meta-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.review-actions {
  display: flex;
  gap: 12px;
}

.btn {
  padding: 10px 24px;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;
}

.btn-reject {
  background: white;
  color: #ef4444;
  border: 1px solid #fee2e2;
}

.btn-reject:hover {
  background: #fef2f2;
}

.btn-approve {
  background: #10b981;
  color: white;
}

.btn-approve:hover {
  background: #059669;
}

.status-badge {
  padding: 6px 16px;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
}

.status-badge.approved {
  background: #f0fdf4;
  color: #10b981;
}

.status-badge.rejected {
  background: #fef2f2;
  color: #ef4444;
}

.status-badge.pending {
  background: #fffbeb;
  color: #b45309;
}

.status-badge.not-submitted {
  background: #f3f4f6;
  color: #6b7280;
}

.review-docs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 10px;
}

.review-doc {
  font-size: 13px;
  padding: 4px 10px;
  border-radius: 6px;
  background: #f0f9ff;
  color: #075985;
  text-decoration: none;
}

.review-doc:hover {
  text-decoration: underline;
}

.reject-box {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 260px;
}

.reject-box textarea {
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  padding: 8px;
  font-family: inherit;
  font-size: 13px;
  resize: vertical;
}

.reject-box .row {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.page-message {
  padding: 12px 16px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 14px;
}

.page-message.error { background: #fef2f2; color: #b91c1c; }
.page-message.success { background: #f0fdf4; color: #15803d; }

.empty-reviews {
  text-align: center;
  color: #6b7280;
  padding: 40px;
  background: white;
  border-radius: 12px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
`;

// Stats Card Component
const StatCard = ({ label, value, icon, iconColor, note }) => (
  <div className="stat-card">
    <div className="stat-header">
      <span className="stat-label">{label}</span>
      <div className={`stat-icon ${iconColor}`}>{icon}</div>
    </div>
    <div className="stat-value">{value}</div>
    {note && <div className="stat-note">{note}</div>}
  </div>
);

const initials = (name = '') =>
  name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || '?';

const timeAgo = (date) => {
  if (!date) return 'not yet';
  const days = Math.floor((Date.now() - new Date(date)) / 86400000);
  if (days < 1) return 'today';
  if (days === 1) return '1 day ago';
  if (days < 30) return `${days} days ago`;
  return new Date(date).toLocaleDateString('en-IN');
};

// Review Card Component
const ReviewCard = ({ review, busy, onVerify, onReject }) => {
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const farm = review.farmDetails || {};
  const place = [farm.location?.city, farm.location?.state].filter(Boolean).join(', ');
  const statusClass = review.kycStatus.toLowerCase().replace(' ', '-');

  return (
    <div className="review-card">
      <div className="review-avatar">{initials(review.fullName)}</div>
      <div className="review-content">
        <div className="review-name">{review.fullName}</div>
        <div className="review-farm">
          {[farm.farmName, farm.farmType && `${farm.farmType} farm`, farm.farmSize && `${farm.farmSize} acres`]
            .filter(Boolean)
            .join(' · ') || 'Farm details not filled in'}
        </div>
        <div className="review-meta">
          {place && <span className="review-meta-item">📍 {place}</span>}
          <span className="review-meta-item">📅 Submitted {timeAgo(review.submittedAt)}</span>
          <span className="review-meta-item">📞 {review.phone}</span>
        </div>
        <div className="review-docs">
          {review.documents.map((doc) => (
            <a key={doc._id} className="review-doc" href={doc.fileUrl} target="_blank" rel="noreferrer">
              📄 {doc.documentType}
            </a>
          ))}
          {review.missingDocuments.map((type) => (
            <span key={type} className="review-doc" style={{ background: '#f3f4f6', color: '#6b7280' }}>
              Missing: {type}
            </span>
          ))}
        </div>
        {review.kycStatus === 'Rejected' && review.rejectionReason && (
          <div className="review-meta" style={{ marginTop: 8 }}>Reason: {review.rejectionReason}</div>
        )}
      </div>
      <div className="review-actions">
        {review.kycStatus !== 'Pending' ? (
          <span className={`status-badge ${statusClass}`}>{review.kycStatus}</span>
        ) : rejecting ? (
          <div className="reject-box">
            <textarea
              rows={2}
              placeholder="Why is this rejected? The farmer will see this."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              aria-label="Rejection reason"
            />
            <div className="row">
              <button className="btn" onClick={() => setRejecting(false)} disabled={busy}>
                Cancel
              </button>
              <button
                className="btn btn-reject"
                disabled={busy || !reason.trim()}
                onClick={() => onReject(review.farmerId, reason.trim())}
              >
                Confirm reject
              </button>
            </div>
          </div>
        ) : (
          <>
            <button className="btn btn-reject" onClick={() => setRejecting(true)} disabled={busy}>
              ✕ Reject
            </button>
            <button className="btn btn-approve" onClick={() => onVerify(review.farmerId)} disabled={busy}>
              ✓ Approve
            </button>
          </>
        )}
      </div>
    </div>
  );
};

const FILTERS = [
  { label: 'Pending', value: 'Pending' },
  { label: 'Verified', value: 'Verified' },
  { label: 'Rejected', value: 'Rejected' },
  { label: 'Not submitted', value: 'Not Submitted' },
  { label: 'All', value: 'all' },
];

// Main App Component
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

  return (
    <>
      <style>{styles}</style>
      <div>
        <Sidebar />
        <main className="main-content admin-main">
          <div className="page-header">
            <h1 className="page-title">KYC Reviews</h1>
            <p className="page-subtitle">Review and approve farmer verification documents</p>
          </div>

          <div className="stats-grid">
            <StatCard label="Farmers" value={total} note="all registered farmers" icon="📄" iconColor="green" />
            <StatCard
              label="Pending Review"
              value={counts.Pending || 0}
              note={counts.Pending ? 'requires attention' : 'all caught up'}
              icon="🕐"
              iconColor="orange"
            />
            <StatCard label="Verified" value={counts.Verified || 0} icon="✓" iconColor="blue" />
            <StatCard label="Rejected" value={counts.Rejected || 0} icon="✕" iconColor="red" />
          </div>

          {message.text && (
            <div className={`page-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
              {message.text}
            </div>
          )}

          <div className="filters-section">
            <div className="filters-row">
              <input
                type="text"
                className="search-input"
                placeholder="Search by name or farm..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  className={`filter-btn ${activeFilter === filter.value ? 'active' : ''}`}
                  onClick={() => setActiveFilter(filter.value)}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          <div className="reviews-list">
            {loading ? (
              <div className="empty-reviews">Loading…</div>
            ) : visible.length === 0 ? (
              <div className="empty-reviews">
                {activeFilter === 'Pending' && !term ? 'No KYC submissions waiting for review.' : 'Nothing matches.'}
              </div>
            ) : (
              visible.map((review) => (
                <ReviewCard
                  key={review.farmerId}
                  review={review}
                  busy={busyId === review.farmerId}
                  onVerify={(id) => act(id, 'verify')}
                  onReject={(id, reason) => act(id, 'reject', reason)}
                />
              ))
            )}
          </div>
        </main>
      </div>
    </>
  );
};

export default Review;
