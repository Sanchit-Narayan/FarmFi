
import React from 'react';
import { UploadBox } from '../KYC_Farmer/UploadBox';

export const DocumentUpload = () => {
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
  };

  return (
    <section style={styles.section}>
      <h3 style={styles.title}>Document Upload</h3>
      
      <UploadBox
        label="ID Proof"
        hint="Upload your government-issued ID (Aadhar, PAN, Voter ID)"
        required
      />

      <UploadBox
        label="Land Ownership Proof"
        hint="Upload land records, property tax receipt, or land deed document"
        required
      />

      <UploadBox
        label="Recent Photo"
        hint="Upload a clear, recent photo of yourself (optional)"
      />
    </section>
  );
};