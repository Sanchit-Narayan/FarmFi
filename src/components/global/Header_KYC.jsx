import React from 'react';
import AppHeader from './AppHeader/AppHeader';

const FARMER_LINKS = [
  { to: '/farmer-dashboard', label: 'Dashboard' },
  { to: '/apply-loan', label: 'Apply for Loan' },
  { to: '/my-wallets', label: 'Wallet' },
  { to: '/kyc-verification', label: 'KYC' },
  { to: '/profile', label: 'Profile' },
];

// Header for farmer pages
export default function Header_KYC() {
  return <AppHeader links={FARMER_LINKS} />;
}
