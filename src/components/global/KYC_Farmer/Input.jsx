
import React from 'react';

export const Input = ({ label, name, type = 'text', placeholder, value, onChange, required = false }) => {
  const styles = {
    group: {
      marginBottom: '1.5rem',
    },
    label: {
      display: 'block',
      color: '#2c3e50',
      fontWeight: '500',
      marginBottom: '0.5rem',
      fontSize: '0.95rem',
    },
    required: {
      color: '#e74c3c',
    },
    input: {
      width: '100%',
      padding: '0.75rem',
      border: '1px solid #dfe6e9',
      borderRadius: '6px',
      fontSize: '0.95rem',
      boxSizing: 'border-box',
    },
  };

  return (
    <div style={styles.group}>
      <label style={styles.label}>
        {label} {required && <span style={styles.required}>*</span>}
      </label>
      <input
        type={type}
        name={name}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        style={styles.input}
      />
    </div>
  );
};


