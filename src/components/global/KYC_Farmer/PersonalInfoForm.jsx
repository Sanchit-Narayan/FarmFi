import React from 'react';
import { Input } from '../KYC_Farmer/Input';

export const PersonalInfoForm = ({ formData, onChange }) => {
  const styles = {
    section: {
      marginBottom: '2.5rem',
    },
    title: {
      fontSize: '1.2rem',
      color: '#2c3e50',
      marginBottom: '1.5rem',
      paddingBottom: '0.5rem',
      borderBottom: '1px solid #ecf0f1',
    },
    row: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '1.5rem',
    },
  };

  return (
    <section style={styles.section}>
      <h3 style={styles.title}>Personal Information</h3>
      
      <Input
        label="Full Name"
        name="fullName"
        placeholder="Enter your full name"
        value={formData.fullName}
        onChange={onChange}
        required
      />

      <div style={styles.row}>
        <Input
          label="Phone Number"
          name="phoneNumber"
          type="tel"
          placeholder="10-digit mobile number"
          value={formData.phoneNumber}
          onChange={onChange}
          required
        />
        <Input
          label="Aadhar Number (or National ID)"
          name="aadharNumber"
          placeholder="Enter your ID number"
          value={formData.aadharNumber}
          onChange={onChange}
          required
        />
      </div>

      <Input
        label="Farm Address"
        name="farmAddress"
        placeholder="Enter your complete farm address"
        value={formData.farmAddress}
        onChange={onChange}
        required
      />
    </section>
  );
};
