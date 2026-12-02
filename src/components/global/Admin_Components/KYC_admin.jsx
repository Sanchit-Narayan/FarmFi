import React from 'react';
import { useNavigate } from 'react-router-dom';
import './KYC_admin.css';

const timeAgo = (date) => {
  if (!date) return '';
  const days = Math.floor((Date.now() - new Date(date)) / 86400000);
  return days < 1 ? 'today' : `${days} day${days === 1 ? '' : 's'} ago`;
};

// Pending KYC submissions on the admin dashboard; decisions happen on /kyc-reviews
const KYCReviews = ({ reviews = [] }) => {
  const navigate = useNavigate();

  return (
    <div className="kyc-container">
      <div className="kyc-header">
        <h3>Pending KYC Reviews</h3>
      </div>

      <div className="kyc-list">
        {reviews.length === 0 && <div className="kyc-item">No KYC submissions waiting.</div>}
        {reviews.slice(0, 5).map((item, index) => (
          <div
            key={item.farmerId}
            className={`kyc-item ${index < Math.min(reviews.length, 5) - 1 ? 'with-border' : ''}`}
          >
            <div>
              <div className="kyc-name">{item.fullName}</div>
              <div className="kyc-farm">
                {[item.farmDetails?.farmType && `${item.farmDetails.farmType} farm`, item.farmDetails?.location?.state]
                  .filter(Boolean)
                  .join(' - ')}
              </div>
              <div className="kyc-submitted">
                Submitted {timeAgo(item.submittedAt)} · {item.documents.length} documents
              </div>
            </div>

            <div className="kyc-actions">
              <button className="btn-approve" onClick={() => navigate('/kyc-reviews')}>
                Review
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KYCReviews;
