import React, { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  BadgeCheck,
  ClipboardList,
  CreditCard,
  FileText,
  HandCoins,
  LayoutDashboard,
  LogOut,
  Menu,
  PiggyBank,
  Search,
  User,
  Wallet,
  X,
} from 'lucide-react';
import Logo from './Logo';
import LogoutButton from './LogoutButton';
import { homePathFor, useAuth } from '../../auth/authContext';
import './AppShell.css';

const NAV = {
  Farmer: [
    { to: '/farmer-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/apply-loan', label: 'Apply for a loan', icon: FileText },
    { to: '/my-wallets', label: 'Wallet', icon: Wallet },
    { to: '/kyc-verification', label: 'KYC', icon: BadgeCheck },
    { to: '/profile', label: 'Profile', icon: User },
  ],
  Lender: [
    { to: '/lender-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/browseLoans', label: 'Browse loans', icon: Search },
    { to: '/investments', label: 'My investments', icon: PiggyBank },
    { to: '/my-wallets', label: 'Wallet', icon: Wallet },
  ],
  Admin: [
    { to: '/admin-dashboard', label: 'Overview', icon: LayoutDashboard },
    { to: '/kyc-reviews', label: 'KYC reviews', icon: BadgeCheck },
    { to: '/loan-requests', label: 'Loan requests', icon: ClipboardList },
    { to: '/payments-admin', label: 'Payments', icon: CreditCard },
  ],
};

const ROLE_LABEL = { Farmer: 'Farmer', Lender: 'Lender', Admin: 'Admin' };

/*
 * Layout for every signed-in page: forest sidebar on desktop, a top bar
 * with a slide-out menu on phones.
 */
export default function AppShell({ children }) {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const items = NAV[user?.role] || [];
  const name = profile?.fullName || user?.username || '';
  const initials = name
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  // Close the phone menu after navigating
  useEffect(() => setOpen(false), [location.pathname]);

  return (
    <div className="shell">
      <aside className={`shell-side ${open ? 'is-open' : ''}`} aria-label="Main navigation">
        <div className="shell-side-top">
          <Logo to={homePathFor(user?.role)} tone="light" />
          <button className="shell-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={20} />
          </button>
        </div>

        <nav className="shell-nav">
          {items.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => (isActive ? 'is-active' : '')}>
                <Icon size={18} strokeWidth={2} aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {user?.role === 'Lender' && (
          <div className="shell-note">
            <HandCoins size={18} aria-hidden="true" />
            <p>Every loan here is to a KYC-verified farmer and earns 12% a year.</p>
          </div>
        )}

        <div className="shell-user">
          <span className="shell-avatar" aria-hidden="true">{initials || '?'}</span>
          <div className="shell-user-text">
            <div className="shell-user-name" title={name}>{name}</div>
            <div className="shell-user-role">{ROLE_LABEL[user?.role]}</div>
          </div>
          <LogoutButton className="shell-logout">
            <LogOut size={18} aria-hidden="true" />
            <span className="visually-hidden">Log out</span>
          </LogoutButton>
        </div>
        <p className="shell-demo">Demo platform · payments are simulated</p>
      </aside>

      {open && <div className="shell-scrim" onClick={() => setOpen(false)} aria-hidden="true" />}

      <div className="shell-main">
        <header className="shell-bar">
          <button className="shell-menu" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={22} />
          </button>
          <Logo to={homePathFor(user?.role)} />
          <span className="shell-avatar small" aria-hidden="true">{initials || '?'}</span>
        </header>
        <main>{children}</main>
      </div>
    </div>
  );
}
