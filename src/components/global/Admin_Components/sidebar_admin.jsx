import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    { icon: '📊', label: 'Dashboard', path: '/admin-dashboard' },
    { icon: '👁️', label: 'KYC Reviews', path: '/kyc-reviews' },
    { icon: '📋', label: 'Loan Requests', path: '/loan-requests' },
    { icon: '💰', label: 'Repayments', path: '/repayments' },
    { icon: '👥', label: 'Farmers', path: '/farmers' },
    { icon: '🏦', label: 'Lenders', path: '/lenders' },
    // { icon: '⚙️', label: 'Settings', path: '/settings' }
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div style={{
      width: '200px',
      backgroundColor: '#ffffff',
      borderRight: '1px solid #e5e7eb',
      height: '100vh',
      position: 'fixed',
      left: 0,
      top: 0,
      paddingTop: '80px'
    }}>
      <nav style={{ padding: '0' }}>
        {menuItems.map((item, index) => (
          <div
            key={index}
            onClick={() => handleNavigation(item.path)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 20px',
              cursor: 'pointer',
              backgroundColor: location.pathname === item.path ? '#10b981' : 'transparent',
              color: location.pathname === item.path ? 'white' : '#6b7280',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease',
              borderRadius: location.pathname === item.path ? '8px' : '0',
              margin: location.pathname === item.path ? '5px 10px' : '0',
            }}
            onMouseEnter={(e) => {
              if (location.pathname !== item.path) {
                e.currentTarget.style.backgroundColor = '#f9fafb';
                e.currentTarget.style.color = '#374151';
              }
            }}
            onMouseLeave={(e) => {
              if (location.pathname !== item.path) {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.color = '#6b7280';
              }
            }}
          >
            <span style={{ fontSize: '16px' }}>{item.icon}</span>
            <span>{item.label}</span>
          </div>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;