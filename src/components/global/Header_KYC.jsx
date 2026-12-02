import React from 'react';
import { Link } from 'react-router-dom';
import LogoutButton from './LogoutButton';
import { useAuth } from '../../auth/authContext';

export default function Header_KYC() {
  const { user, profile } = useAuth();
  const displayName = profile?.fullName || user?.username || 'Farmer';
  const styles = {
    header: { backgroundColor: '#2c3e50', color: 'white', padding: '1rem 0', boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    content: { maxWidth: '1200px', margin: '0 auto', padding: '0 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
    logo: { display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.5rem', fontWeight: 'bold' },
    logoIcon: { backgroundColor: '#27ae60', width: '36px', height: '36px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' },
    nav: { display: 'flex', gap: '2rem', alignItems: 'center' },
    navLink: { color: 'white', textDecoration: 'none', fontSize: '0.95rem' },
    kycBtn: { color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem', fontWeight: '500', textDecoration: 'none' },
    userMenu: { display: 'flex', alignItems: 'center', gap: '1rem', color: 'white' },
    logoutBtn: { background: 'transparent', color: 'white', border: '1px solid rgba(255,255,255,0.6)', padding: '0.4rem 0.9rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' },
  };

  return (
    <header style={styles.header}>
      <div style={styles.content}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>🌾</div>
          <span>FarmFi</span>
        </div>

        {/* ✅ Cleaned Navigation Section */}
        <nav style={styles.nav}>
          <Link to="/farmer-dashboard" style={styles.kycBtn}>Dashboard</Link>
          {/* <Link to="/farmer-dashboard" style={styles.kycBtn}>Farmer Dashboard</Link> */}
          <Link to="/dashboard" style={styles.kycBtn}>Profile</Link>
          <Link to="/my-wallets" style={styles.kycBtn}>Wallets</Link>
          <Link to="/kyc-verification" style={styles.kycBtn}>KYC Verification</Link>
        </nav>

        <div style={styles.userMenu}>
          <span>👤 {displayName}</span>
          <LogoutButton style={styles.logoutBtn} />
        </div>
      </div>
    </header>
  );
}
