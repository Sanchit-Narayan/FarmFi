import React from 'react';

/* Small presentational building blocks shared by every page. */

export const PageHead = ({ title, sub, eyebrow, actions }) => (
  <div className="page-head">
    <div>
      {eyebrow && <div className="eyebrow">{eyebrow}</div>}
      <h1 className="page-title">{title}</h1>
      {sub && <p className="page-sub">{sub}</p>}
    </div>
    {actions && <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>{actions}</div>}
  </div>
);

export const Stat = ({ label, value, note, tone, loading }) => (
  <div className={`stat ${tone ? `is-${tone}` : ''}`}>
    <span className="stat-label">{label}</span>
    {loading ? <span className="skeleton" style={{ height: 30, width: '60%' }} /> : <span className="stat-value">{value}</span>}
    {note && <span className="stat-note">{note}</span>}
  </div>
);

const BADGE_TONE = {
  Pending: 'blue',
  Approved: 'amber',
  Funding: 'amber',
  Active: 'green',
  Completed: 'dark',
  Rejected: 'red',
  Verified: 'green',
  'Not Submitted': '',
  Overdue: 'red',
  Paid: 'green',
  Processing: 'blue',
  'On Track': 'green',
};

export const StatusBadge = ({ status, children }) => (
  <span className={`badge ${BADGE_TONE[status] ? `badge-${BADGE_TONE[status]}` : ''}`}>{children || status}</span>
);

export const Alert = ({ tone = 'info', children, action }) => (
  <div className={`alert alert-${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
    <div>{children}</div>
    {action}
  </div>
);

export const Empty = ({ title, children, action }) => (
  <div className="empty">
    {title && <div className="empty-title">{title}</div>}
    {children && <p>{children}</p>}
    {action}
  </div>
);

export const Progress = ({ value, alert }) => (
  <div className={`progress ${alert ? 'is-alert' : ''}`} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <span style={{ width: `${Math.min(100, Math.max(0, value || 0))}%` }} />
  </div>
);

export const Skeleton = ({ height = 16, width = '100%' }) => <div className="skeleton" style={{ height, width }} />;
