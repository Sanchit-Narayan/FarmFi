import React from 'react';
import './KYC_admin.css';

const KYCReviews = () => {
  const kycData = [
    {
      name: 'Sanchit Narayan',
      farm: 'Coffee Farm - Kerala',
      submitted: '2 days ago',
    },
    {
      name: 'Shlok Gawade',
      farm: 'Wheat Farm - Punjab',
      submitted: '1 day ago',
    },
  ];

  return (
    <div className="kyc-container">
      <div className="kyc-header">
        <h3>Pending KYC Reviews</h3>
      </div>

      <div className="kyc-list">
        {kycData.map((item, index) => (
          <div
            key={index}
            className={`kyc-item ${index < kycData.length - 1 ? 'with-border' : ''}`}
          >
            <div>
              <div className="kyc-name">{item.name}</div>
              <div className="kyc-farm">{item.farm}</div>
              <div className="kyc-submitted">Submitted {item.submitted}</div>
            </div>

            <div className="kyc-actions">
              <button className="btn-reject">✕ Reject</button>
              <button className="btn-approve">✓ Approve</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default KYCReviews;
