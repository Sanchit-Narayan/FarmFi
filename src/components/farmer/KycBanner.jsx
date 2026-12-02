import React from 'react';
import { Link } from 'react-router-dom';
import { Alert } from '../ui';

// Shown on farmer pages until KYC is verified.
const COPY = {
  'Not Submitted': {
    tone: 'warn',
    title: 'Verify your identity to start borrowing.',
    text: 'Upload an ID proof and a farm ownership document. A reviewer checks them, usually within a day.',
    action: 'Upload documents',
  },
  Pending: {
    tone: 'info',
    title: 'Your documents are being reviewed.',
    text: 'You can apply for a loan as soon as a reviewer verifies them.',
  },
  Rejected: {
    tone: 'error',
    title: 'Your documents need another look.',
    action: 'Upload again',
  },
};

export default function KycBanner({ kyc }) {
  if (!kyc || kyc.kycStatus === 'Verified') return null;
  const c = COPY[kyc.kycStatus] || COPY['Not Submitted'];
  const text = kyc.kycStatus === 'Rejected' ? `Reason: ${kyc.rejectionReason || 'not given'}` : c.text;

  return (
    <Alert
      tone={c.tone}
      action={c.action && <Link to="/kyc-verification" className="btn btn-primary btn-sm">{c.action}</Link>}
    >
      <strong>{c.title}</strong> {text}
    </Alert>
  );
}
