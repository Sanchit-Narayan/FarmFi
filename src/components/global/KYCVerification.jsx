import React from 'react';
import { Link } from 'react-router-dom';

// KYC status card on the farmer dashboard.
const STATES = {
  'Not Submitted': {
    icon: '!',
    iconClass: 'pending',
    title: 'Verification needed',
    text: 'Upload your ID proof and farm ownership documents to start applying for loans.',
  },
  Pending: {
    icon: '⏳',
    iconClass: 'pending',
    title: 'Under review',
    text: 'An admin is checking your documents. This usually takes a day.',
  },
  Verified: {
    icon: '✓',
    iconClass: 'verified',
    title: 'Verification complete',
    text: 'Your documents have been verified. You can apply for loans.',
  },
  Rejected: {
    icon: '✖',
    iconClass: 'rejected',
    title: 'Verification rejected',
    text: 'Please upload corrected documents.',
  },
};

const KYCVerification = ({ kyc }) => {
  if (!kyc) return null;
  const state = STATES[kyc.kycStatus] || STATES['Not Submitted'];

  return (
    <section className="section">
      <h2 className="section-title">KYC Verification</h2>
      <div className="kyc-container">
        <div className="kyc-status">
          <div className="kyc-icon-container">
            <div className={`kyc-icon ${state.iconClass}`}>{state.icon}</div>
          </div>
          <div className="kyc-info">
            <h3>{state.title}</h3>
            <p>{state.text}</p>
            {kyc.kycStatus === 'Rejected' && kyc.rejectionReason && (
              <p><strong>Reason:</strong> {kyc.rejectionReason}</p>
            )}
          </div>
          <span className={`status ${state.iconClass}`}>{kyc.kycStatus}</span>
        </div>
        <div className="verification-items">
          {kyc.documents.map((doc) => (
            <div key={doc._id} className="verification-item">
              <span className="verification-icon">📄</span>
              <span className="verification-text">
                {doc.documentType}: {doc.verificationStatus}
              </span>
            </div>
          ))}
          {kyc.missingDocuments.map((type) => (
            <div key={type} className="verification-item">
              <span className="verification-icon">⬜</span>
              <span className="verification-text">{type}: not uploaded</span>
            </div>
          ))}
        </div>
        {kyc.kycStatus !== 'Verified' && kyc.kycStatus !== 'Pending' && (
          <Link to="/kyc-verification" className="apply-loan-btn" style={{ marginTop: '1rem', display: 'inline-block' }}>
            Upload documents
          </Link>
        )}
      </div>
    </section>
  );
};

export default KYCVerification;
