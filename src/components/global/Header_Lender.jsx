import React from 'react';
import AppHeader from './AppHeader/AppHeader';

const LENDER_LINKS = [
  { to: '/lender-dashboard', label: 'Dashboard' },
  { to: '/browseLoans', label: 'Browse Loans' },
  { to: '/investments', label: 'My Investments' },
  { to: '/my-wallets', label: 'Wallet' },
];

// Header for lender pages
export default function Header_Lender() {
  return <AppHeader links={LENDER_LINKS} />;
}
