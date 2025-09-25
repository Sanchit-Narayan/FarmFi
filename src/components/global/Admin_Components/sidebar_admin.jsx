import React from 'react';

const Sidebar = ({ activeItem = 'Dashboard' }) => {
  const menuItems = [
    { icon: '📊', label: 'Dashboard', active: true },
    { icon: '👁️', label: 'KYC Reviews', active: false },
    { icon: '📋', label: 'Loan Requests', active: false },
    { icon: '💰', label: 'Repayments', active: false },
    { icon: '👥', label: 'Farmers', active: false },
    { icon: '🏦', label: 'Lenders', active: false },
    { icon: '⚙️', label: 'Settings', active: false }
  ];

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
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '12px 20px',
              cursor: 'pointer',
              backgroundColor: item.label === activeItem ? '#10b981' : 'transparent',
              color: item.label === activeItem ? 'white' : '#6b7280',
              fontSize: '14px',
              fontWeight: '500',
              transition: 'all 0.2s ease',
              borderRadius: item.label === activeItem ? '8px' : '0',
              margin: item.label === activeItem ? '5px 10px' : '0',
            }}
            onMouseEnter={(e) => {
              if (item.label !== activeItem) {
                e.target.style.backgroundColor = '#f9fafb';
                e.target.style.color = '#374151';
              }
            }}
            onMouseLeave={(e) => {
              if (item.label !== activeItem) {
                e.target.style.backgroundColor = 'transparent';
                e.target.style.color = '#6b7280';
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