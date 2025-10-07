
import React from 'react';

export const Button = ({ children, onClick, variant = 'primary', fullWidth = false }) => {
  const baseStyle = {
    border: 'none',
    padding: '1rem 1.5rem',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '1rem',
    fontWeight: '600',
    width: fullWidth ? '100%' : 'auto',
  };

  const variants = {
    primary: {
      backgroundColor: '#27ae60',
      color: 'white',
    },
    secondary: {
      backgroundColor: '#3498db',
      color: 'white',
    },
  };

  return (
    <button 
      onClick={onClick} 
      style={{ ...baseStyle, ...variants[variant] }}
    >
      {children}
    </button>
  );
};
