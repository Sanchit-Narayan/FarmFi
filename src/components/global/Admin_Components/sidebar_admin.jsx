import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import LogoutButton from '../LogoutButton';
import { useAuth } from '../../../auth/authContext';
import './sidebar_admin.css';

const MENU = [
  { icon: '📊', label: 'Dashboard', path: '/admin-dashboard' },
  { icon: '👁️', label: 'KYC Reviews', path: '/kyc-reviews' },
  { icon: '📋', label: 'Loan Requests', path: '/loan-requests' },
  { icon: '💳', label: 'Payments', path: '/payments-admin' },
];

const Sidebar = () => {
  const { user } = useAuth();

  return (
    <aside className="admin-sidebar">
      <Link to="/admin-dashboard" className="admin-sidebar-brand">
        <span className="admin-sidebar-brand-icon" aria-hidden="true">🌾</span>
        FarmFi
      </Link>

      <nav className="admin-sidebar-nav" aria-label="Admin">
        {MENU.map((item) => (
          <NavLink key={item.path} to={item.path} className={({ isActive }) => (isActive ? 'active' : '')}>
            <span aria-hidden="true">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar-user">
        <div className="admin-sidebar-name">👤 {user?.username || 'Admin'}</div>
        <LogoutButton className="admin-sidebar-logout" />
      </div>
    </aside>
  );
};

export default Sidebar;
