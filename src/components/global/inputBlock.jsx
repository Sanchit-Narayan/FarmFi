import React from 'react';
import './InputBlock.css';

const InputBlock = ({ type, placeholder, value, onChange, className = '' }) => {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className={`input-block ${className}`}
    />
  );
};

export default InputBlock;