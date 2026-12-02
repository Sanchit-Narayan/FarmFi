import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import LogoutButton from '../LogoutButton';
import { homePathFor, useAuth } from '../../../auth/authContext';
import './AppHeader.css';

// Top bar for signed-in farmers and lenders. On phones the links become a
// swipeable row under the logo.
export default function AppHeader({ links }) {
  const { user, profile } = useAuth();
  const displayName = profile?.fullName || user?.username || '';

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link to={homePathFor(user?.role)} className="app-header-logo">
          <span className="app-header-logo-icon" aria-hidden="true">🌾</span>
          <span>FarmFi</span>
        </Link>

        <nav className="app-header-nav" aria-label="Main">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => (isActive ? 'active' : '')}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="app-header-user">
          <span className="app-header-name" title={displayName}>
            👤 {displayName}
          </span>
          <LogoutButton className="app-header-logout" />
        </div>
      </div>
    </header>
  );
}
