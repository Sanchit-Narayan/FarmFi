import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import LogoutButton from '../LogoutButton';
import { useAuth } from '../../../auth/authContext';

const Sidebar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const menuItems = [
    { icon: '📊', label: 'Dashboard', path: '/admin-dashboard' },
    { icon: '👁️', label: 'KYC Reviews', path: '/kyc-reviews' },
    { icon: '📋', label: 'Loan Requests', path: '/loan-requests' },
    { icon: '💳', label: 'Payments', path: '/payments-admin' },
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

      <div style={{ position: 'absolute', bottom: '24px', left: 0, right: 0, padding: '0 20px' }}>
        <div style={{ fontSize: '13px', color: '#6b7280', marginBottom: '8px' }}>
          👤 {user?.username || 'Admin'}
        </div>
        <LogoutButton
          style={{
            width: '100%',
            padding: '8px 12px',
            border: '1px solid #e5e7eb',
            borderRadius: '8px',
            background: '#ffffff',
            color: '#374151',
            cursor: 'pointer',
            fontSize: '14px',
          }}
        />
      </div>
    </div>
  );
};

export default Sidebar;