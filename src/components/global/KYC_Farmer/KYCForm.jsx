import React, { useState } from 'react';
import { PersonalInfoForm } from '../KYC_Farmer/PersonalInfoForm';
import { DocumentUpload } from '../KYC_Farmer/DocumentUpload';
import { Button } from '../KYC_Farmer/Button';

export const KYCForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    aadharNumber: '',
    farmAddress: '',
    agreedToTerms: false,
  });

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = () => {
    console.log('Form submitted:', formData);
    alert('KYC Documents Submitted Successfully!');
  };

  const styles = {
    card: {
      background: 'white',
      padding: '2.5rem',
      borderRadius: '12px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },
    title: {
      fontSize: '1.5rem',
      color: '#2c3e50',
      marginBottom: '0.5rem',
    },
    subtitle: {
      color: '#7f8c8d',
      marginBottom: '2rem',
    },
    checkbox: {
      display: 'flex',
      gap: '0.75rem',
      marginBottom: '1.5rem',
      alignItems: 'flex-start',
    },
    checkboxInput: {
      marginTop: '0.25rem',
      width: '18px',
      height: '18px',
      cursor: 'pointer',
    },
    checkboxLabel: {
      margin: 0,
      fontWeight: 'normal',
      cursor: 'pointer',
      color: '#2c3e50',
    },
    helpText: {
      textAlign: 'center',
      color: '#7f8c8d',
      fontSize: '0.9rem',
      marginTop: '1rem',
    },
    helpLink: {
      color: '#3498db',
      textDecoration: 'none',
    },
  };

  return (
    <div style={styles.card}>
      <h2 style={styles.title}>KYC Verification</h2>
      <p style={styles.subtitle}>
        Please complete this verification to access loans on FarmFi. 
        All information will be kept secure and private.
      </p>

      <PersonalInfoForm formData={formData} onChange={handleInputChange} />
      <DocumentUpload />

      <div style={styles.checkbox}>
        <input
          type="checkbox"
          name="agreedToTerms"
          checked={formData.agreedToTerms}
          onChange={handleInputChange}
          style={styles.checkboxInput}
        />
        <label style={styles.checkboxLabel}>
          I confirm that all information provided is accurate and true. 
          I authorize FarmFi to verify my information with relevant authorities.
        </label>
      </div>

      <Button onClick={handleSubmit} variant="primary" fullWidth>
        Submit KYC Documents
      </Button>
      
      <p style={styles.helpText}>
        Need help? <a href="#" style={styles.helpLink}>Contact our support team</a>
      </p>
    </div>
  );
};
