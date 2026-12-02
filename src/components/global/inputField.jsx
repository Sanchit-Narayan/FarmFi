import React from 'react';
import './inputField.css';

const InputField = ({ 
  type = 'text', 
  placeholder, 
  value, 
  onChange, 
  label, 
  error,
  required = true,
  className = '' 
}) => {
  return (
    <div className={`input-field-container ${className}`}>
      {label && (
        <label className="input-label">
          {label}
          {required && <span className="required">*</span>}
        </label>
      )}
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        required={required}
        className={`input-field ${error ? 'input-error' : ''}`}
      />
      {error && (
        <p className="error-text">{error}</p>
      )}
    </div>
  );
};

export default InputField;