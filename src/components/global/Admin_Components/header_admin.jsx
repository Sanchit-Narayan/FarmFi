import React from 'react';
import './header_admin.css';

const HeaderAdmin = () => {
  return (
    <div className="header-admin">
      <div className="header-left">
        <div className="logo-box">
          <span className="logo-icon">🌱</span>
        </div>
        <span className="brand-name">FarmFi</span>
        <span className="portal-text">Admin Portal</span>
      </div>
      
      <div className="header-right">
        <span className="admin-name">John Admin</span>
        <div className="profile-dropdown">
          <span className="dropdown-icon">▼</span>
        </div>
      </div>
    </div>
  );
};

export default HeaderAdmin;
