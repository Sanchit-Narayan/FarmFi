import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../auth/authContext';

/* Logs the user out and returns them to the home page. */
export default function LogoutButton({ style, className, children = 'Log out' }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleClick = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <button type="button" onClick={handleClick} style={style} className={className}>
      {children}
    </button>
  );
}
