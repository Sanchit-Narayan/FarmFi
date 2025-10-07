
import React from 'react';

export const AlertBox = ({ title, message }) => {
  const styles = {
    alert: {
      backgroundColor: '#fff3cd',
      border: '1px solid #ffc107',
      borderRadius: '8px',
      padding: '1rem 1.5rem',
      display: 'flex',
      gap: '1rem',
      marginBottom: '1.5rem',
    },
    icon: {
      fontSize: '1.5rem',
    },
    title: {
      display: 'block',
      color: '#856404',
      marginBottom: '0.25rem',
    },
    message: {
      color: '#856404',
      fontSize: '0.9rem',
      margin: 0,
    },
  };

  return (
    <div style={styles.alert}>
      <div style={styles.icon}>⚠️</div>
      <div>
        <strong style={styles.title}>{title}</strong>
        <p style={styles.message}>{message}</p>
      </div>
    </div>
  );
};
