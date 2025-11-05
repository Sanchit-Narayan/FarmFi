import React, { useState, useRef } from 'react';
import { Upload } from 'lucide-react';
import { PersonalInfoForm } from '../KYC_Farmer/PersonalInfoForm';
import { Button } from '../KYC_Farmer/Button';

export const KYCForm = () => {
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    aadharNumber: '',
    farmAddress: '',
    agreedToTerms: false,
  });

  const [files, setFiles] = useState({
    idProof: null,
    landOwnership: null,
  });

  const idProofInputRef = useRef(null);
  const landOwnershipInputRef = useRef(null);

  // 🔹 Handle input form fields
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  // 🔹 Handle file selection
  const handleFileChange = (fileType, file) => {
    if (file && file.size > 10 * 1024 * 1024) {
      alert('File size exceeds 10MB limit.');
      return;
    }
    setFiles((prev) => ({
      ...prev,
      [fileType]: file,
    }));
  };

  // 🔹 File selector open
  const handleFileSelect = (fileType, inputRef) => {
    inputRef.current.click();
  };

  // 🔹 Handle file input
  const handleFileInputChange = (fileType, e) => {
    const file = e.target.files[0];
    if (file) {
      handleFileChange(fileType, file);
    }
  };

  // 🔹 Submit form
  const handleSubmit = () => {
    if (!files.idProof || !files.landOwnership) {
      alert('Please upload all required documents.');
      return;
    }
    console.log('Form submitted:', formData, files);
    alert('KYC Documents Submitted Successfully!');
  };

  // 🔹 Styling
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
    section: {
      marginBottom: '2rem',
    },
    sectionTitle: {
      fontSize: '1.125rem',
      color: '#2c3e50',
      marginBottom: '1.5rem',
      fontWeight: '600',
    },
    uploadGroup: {
      marginBottom: '1.5rem',
    },
    label: {
      display: 'block',
      color: '#2c3e50',
      marginBottom: '0.5rem',
      fontWeight: '500',
    },
    required: {
      color: '#e74c3c',
    },
    helpTextSmall: {
      fontSize: '0.875rem',
      color: '#7f8c8d',
      marginBottom: '0.75rem',
    },
    uploadBox: {
      border: '2px dashed #cbd5e0',
      borderRadius: '8px',
      padding: '2rem',
      textAlign: 'center',
      background: '#f8f9fa',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
    },
    uploadIcon: {
      margin: '0 auto 1rem',
      width: '48px',
      height: '48px',
      color: '#95a5a6',
    },
    uploadText: {
      color: '#2c3e50',
      marginBottom: '0.5rem',
    },
    fileInfo: {
      fontSize: '0.875rem',
      color: '#7f8c8d',
    },
    selectButton: {
      background: '#3498db',
      color: 'white',
      border: 'none',
      padding: '0.625rem 1.5rem',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '0.9rem',
      fontWeight: '500',
      marginTop: '0.75rem',
      transition: 'background 0.3s ease',
    },
    hiddenInput: {
      display: 'none',
    },
    selectedFile: {
      marginTop: '0.75rem',
      padding: '0.75rem',
      background: '#e8f5e9',
      borderRadius: '6px',
      color: '#27ae60',
      fontSize: '0.875rem',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '0.5rem',
    },
    removeButton: {
      marginLeft: '1rem',
      color: '#e74c3c',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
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

      {/* Document Upload Section */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Document Upload</h3>

        {/* ID Proof Upload */}
        <div style={styles.uploadGroup}>
          <label style={styles.label}>
            ID Proof <span style={styles.required}>*</span>
          </label>
          <p style={styles.helpTextSmall}>
            Upload your government-issued ID (Aadhar, PAN, Voter ID)
          </p>

          <input
            ref={idProofInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            style={styles.hiddenInput}
            onChange={(e) => handleFileInputChange('idProof', e)}
          />

          <div
            style={styles.uploadBox}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#3498db';
              e.currentTarget.style.background = '#eef6fc';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#cbd5e0';
              e.currentTarget.style.background = '#f8f9fa';
            }}
            onClick={() => handleFileSelect('idProof', idProofInputRef)}
          >
            <Upload style={styles.uploadIcon} />
            <p style={styles.uploadText}>Drag and drop or click to upload</p>
            <p style={styles.fileInfo}>Supported formats: JPG, PNG, PDF. Max: 10MB</p>
            <button
              style={styles.selectButton}
              onClick={(e) => {
                e.stopPropagation();
                handleFileSelect('idProof', idProofInputRef);
              }}
            >
              Select File
            </button>
          </div>

          {files.idProof && (
            <div style={styles.selectedFile}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              {files.idProof.name}
              <button
                style={styles.removeButton}
                onClick={() => handleFileChange('idProof', null)}
              >
                Remove
              </button>
            </div>
          )}
        </div>

        {/* Land Ownership Upload */}
        <div style={styles.uploadGroup}>
          <label style={styles.label}>
            Land Ownership Proof <span style={styles.required}>*</span>
          </label>
          <p style={styles.helpTextSmall}>
            Upload land records, property tax receipt, or land deed document
          </p>

          <input
            ref={landOwnershipInputRef}
            type="file"
            accept=".jpg,.jpeg,.png,.pdf"
            style={styles.hiddenInput}
            onChange={(e) => handleFileInputChange('landOwnership', e)}
          />

          <div
            style={styles.uploadBox}
            onMouseEnter={(e) => {
              e.currentTarget.style.borderColor = '#3498db';
              e.currentTarget.style.background = '#eef6fc';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.borderColor = '#cbd5e0';
              e.currentTarget.style.background = '#f8f9fa';
            }}
            onClick={() => handleFileSelect('landOwnership', landOwnershipInputRef)}
          >
            <Upload style={styles.uploadIcon} />
            <p style={styles.uploadText}>Drag and drop or click to upload</p>
            <p style={styles.fileInfo}>Supported formats: JPG, PNG, PDF. Max: 10MB</p>
            <button
              style={styles.selectButton}
              onClick={(e) => {
                e.stopPropagation();
                handleFileSelect('landOwnership', landOwnershipInputRef);
              }}
            >
              Select File
            </button>
          </div>

          {files.landOwnership && (
            <div style={styles.selectedFile}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              {files.landOwnership.name}
              <button
                style={styles.removeButton}
                onClick={() => handleFileChange('landOwnership', null)}
              >
                Remove
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Terms Checkbox */}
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