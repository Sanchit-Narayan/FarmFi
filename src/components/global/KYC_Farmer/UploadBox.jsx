
import React from 'react';
import { Upload } from 'lucide-react';

export const UploadBox = ({ label, hint, required = false }) => {
  const styles = {
    container: {
      marginBottom: '2rem',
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
    hint: {
      color: '#7f8c8d',
      fontSize: '0.85rem',
      marginBottom: '0.75rem',
    },
    box: {
      border: '2px dashed #dfe6e9',
      borderRadius: '8px',
      padding: '2rem',
      textAlign: 'center',
      backgroundColor: '#f8f9fa',
    },
    icon: {
      color: '#95a5a6',
      width: '48px',
      height: '48px',
      margin: '0 auto 1rem',
    },
    text: {
      color: '#2c3e50',
      marginBottom: '0.5rem',
    },
    format: {
      color: '#7f8c8d',
      fontSize: '0.85rem',
      marginBottom: '1rem',
    },
    button: {
      backgroundColor: '#3498db',
      color: 'white',
      border: 'none',
      padding: '0.6rem 1.5rem',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '0.9rem',
    },
  };

  return (
    <div style={styles.container}>
      <label style={styles.label}>
        {label} {required && <span style={styles.required}>*</span>}
      </label>
      <p style={styles.hint}>{hint}</p>
      <div style={styles.box}>
        <Upload style={styles.icon} />
        <p style={styles.text}>Drag and drop or click to upload</p>
        <p style={styles.format}>Supported formats: JPG, PNG, PDF, Max: 10MB</p>
        <button style={styles.button}>Select file</button>
      </div>
    </div>
  );
};
