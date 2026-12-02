import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload } from 'lucide-react';
import { Button } from '../KYC_Farmer/Button';
import api, { errorMessage } from '../../../api/client';

const MAX_SIZE = 5 * 1024 * 1024; // must match the backend limit
const ACCEPTED = ['application/pdf', 'image/jpeg', 'image/png'];

const DOCUMENTS = [
  {
    type: 'ID Proof',
    required: true,
    help: 'Your government-issued ID (Aadhaar, PAN, Voter ID)',
  },
  {
    type: 'Farm Ownership',
    required: true,
    help: 'Land records, property tax receipt, or land deed',
  },
  {
    type: 'Address Proof',
    required: false,
    help: 'Optional: utility bill or bank statement',
  },
];

const STATUS_BANNER = {
  'Not Submitted': { bg: '#f3f4f6', color: '#374151', text: 'Upload the required documents to submit your KYC.' },
  Pending: { bg: '#fef3c7', color: '#92400e', text: 'Your documents are under review. We will update you soon.' },
  Verified: { bg: '#dcfce7', color: '#166534', text: 'Your KYC is verified. You can apply for loans.' },
  Rejected: { bg: '#fee2e2', color: '#991b1b', text: 'Your KYC was rejected. Please upload corrected documents.' },
};

export const KYCForm = () => {
  const [kyc, setKyc] = useState(null);
  const [files, setFiles] = useState({});
  const [agreed, setAgreed] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);
  const inputRefs = useRef({});

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/kyc/me');
      setKyc(data.kyc);
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Could not load your KYC status.') });
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onDocument = (type) => kyc?.documents.find((d) => d.documentType === type);
  const locked = kyc?.kycStatus === 'Verified' || kyc?.kycStatus === 'Pending';

  const handleFileChange = (type, file) => {
    if (file && !ACCEPTED.includes(file.type)) {
      setMessage({ type: 'error', text: 'Upload a PDF, JPG or PNG file.' });
      return;
    }
    if (file && file.size > MAX_SIZE) {
      setMessage({ type: 'error', text: 'File size exceeds the 5 MB limit.' });
      return;
    }
    setMessage({ type: '', text: '' });
    setFiles((prev) => ({ ...prev, [type]: file }));
  };

  const handleSubmit = async () => {
    const missing = DOCUMENTS.filter((d) => d.required && !files[d.type] && !onDocument(d.type));
    if (missing.length) {
      setMessage({ type: 'error', text: `Please upload: ${missing.map((d) => d.type).join(', ')}.` });
      return;
    }
    const toUpload = Object.entries(files).filter(([, f]) => f);
    if (!toUpload.length) {
      setMessage({ type: 'error', text: 'Choose at least one new file to upload.' });
      return;
    }
    if (!agreed) {
      setMessage({ type: 'error', text: 'Please confirm that your information is accurate.' });
      return;
    }

    setSubmitting(true);
    setMessage({ type: '', text: '' });
    try {
      let last;
      for (const [documentType, file] of toUpload) {
        const body = new FormData();
        body.append('documentType', documentType);
        body.append('document', file);
        last = await api.post('/kyc/upload', body);
      }
      setKyc(last.data.kyc);
      setFiles({});
      setMessage({ type: 'success', text: last.data.message });
    } catch (err) {
      setMessage({ type: 'error', text: errorMessage(err, 'Upload failed. Please try again.') });
      load();
    } finally {
      setSubmitting(false);
    }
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

      {kyc && (
        <div
          role="status"
          style={{
            background: STATUS_BANNER[kyc.kycStatus]?.bg,
            color: STATUS_BANNER[kyc.kycStatus]?.color,
            padding: '1rem',
            borderRadius: '8px',
            marginBottom: '1.5rem',
          }}
        >
          <strong>Status: {kyc.kycStatus}.</strong> {STATUS_BANNER[kyc.kycStatus]?.text}
          {kyc.kycStatus === 'Rejected' && kyc.rejectionReason && (
            <div style={{ marginTop: '0.5rem' }}>Reason: {kyc.rejectionReason}</div>
          )}
        </div>
      )}

      <p style={styles.helpTextSmall}>
        Your name, phone and farm address come from your <Link to="/profile">profile</Link>.
        Make sure they match your documents.
      </p>

      {/* Document Upload Section */}
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Documents</h3>

        {DOCUMENTS.map((doc) => {
          const existing = onDocument(doc.type);
          const chosen = files[doc.type];
          return (
            <div key={doc.type} style={styles.uploadGroup}>
              <label style={styles.label}>
                {doc.type} {doc.required && <span style={styles.required}>*</span>}
              </label>
              <p style={styles.helpTextSmall}>{doc.help}</p>

              {existing && (
                <div style={{ ...styles.selectedFile, background: '#f0f9ff', color: '#075985' }}>
                  📄 {existing.originalName || doc.type} · {existing.verificationStatus}
                  <a href={existing.fileUrl} target="_blank" rel="noreferrer" style={{ marginLeft: '1rem' }}>
                    View
                  </a>
                </div>
              )}

              {!locked && (
                <>
                  <input
                    ref={(el) => {
                      inputRefs.current[doc.type] = el;
                    }}
                    type="file"
                    accept=".jpg,.jpeg,.png,.pdf"
                    aria-label={`${doc.type} file`}
                    style={styles.hiddenInput}
                    onChange={(e) => {
                      handleFileChange(doc.type, e.target.files[0] || null);
                      e.target.value = '';
                    }}
                  />

                  <div
                    style={{ ...styles.uploadBox, marginTop: existing ? '0.75rem' : 0 }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#3498db';
                      e.currentTarget.style.background = '#eef6fc';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#cbd5e0';
                      e.currentTarget.style.background = '#f8f9fa';
                    }}
                    onClick={() => inputRefs.current[doc.type]?.click()}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      handleFileChange(doc.type, e.dataTransfer.files[0] || null);
                    }}
                  >
                    <Upload style={styles.uploadIcon} />
                    <p style={styles.uploadText}>
                      {existing ? 'Replace this document' : 'Drag and drop or click to upload'}
                    </p>
                    <p style={styles.fileInfo}>Supported formats: JPG, PNG, PDF. Max: 5MB</p>
                  </div>

                  {chosen && (
                    <div style={styles.selectedFile}>
                      ✓ {chosen.name}
                      <button
                        type="button"
                        style={styles.removeButton}
                        onClick={() => handleFileChange(doc.type, null)}
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      {!locked && (
      <>
      {/* Terms Checkbox */}
      <div style={styles.checkbox}>
        <input
          id="kyc-agree"
          type="checkbox"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
          style={styles.checkboxInput}
        />
        <label htmlFor="kyc-agree" style={styles.checkboxLabel}>
          I confirm that all information provided is accurate and true. 
          I authorize FarmFi to verify my information with relevant authorities.
        </label>
      </div>

      <Button onClick={handleSubmit} variant="primary" fullWidth disabled={submitting}>
        {submitting ? 'Uploading…' : 'Submit KYC Documents'}
      </Button>
      </>
      )}

      {message.text && (
        <p
          role={message.type === 'error' ? 'alert' : 'status'}
          style={{
            marginTop: '1rem',
            textAlign: 'center',
            color: message.type === 'error' ? '#dc2626' : '#16a34a',
          }}
        >
          {message.text}
        </p>
      )}

      <p style={styles.helpText}>
        Need help? <a href="mailto:support@farmfi.demo" style={styles.helpLink}>Contact our support team</a>
      </p>
    </div>
  );
};