import { createContext, useContext } from 'react';

export const AuthContext = createContext(null);

/** Access { user, profile, loading, login, register, logout, refresh }. */
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
};

/** Where each role lands after signing in. */
export const homePathFor = (role) =>
  ({
    Farmer: '/farmer-dashboard',
    Lender: '/lender-dashboard',
    Admin: '/admin-dashboard',
  })[role] || '/';
