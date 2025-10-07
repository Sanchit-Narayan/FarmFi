import React from 'react';

const KYCVerification1 = () => {
  return (
    <section className="section">
      <h2 className="section-title">KYC Verification</h2>
      <div className="kyc-container">
        <div className="kyc-status">
          <div className="kyc-icon-container">
            <div className="kyc-icon verified">✓</div>
          </div>
          <div className="kyc-info">
            <h3>Verification Complete</h3>
            <p>Your documents have been verified successfully</p>
          </div>
          <span className="status verified">Verified</span>
        </div>
        <div className="verification-items">
          <div className="verification-item">
            <span className="verification-icon">📄</span>
            <span className="verification-text">ID Proof: Verified</span>
          </div>
          <div className="verification-item">
            <span className="verification-icon">🏡</span>
            <span className="verification-text">Land Proof: Verified</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default KYCVerification1;