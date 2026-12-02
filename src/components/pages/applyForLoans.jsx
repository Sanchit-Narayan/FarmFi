import React, { useState, useEffect } from 'react';
import Header_KYC from '../global/Header_KYC';

const LoanApplicationForm = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [submitted, setSubmitted] = useState(false);
  const [applicationId, setApplicationId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  
  // State for the logged-in farmer's ID
  const [farmerId, setFarmerId] = useState(null);

  const [formData, setFormData] = useState({
    // Personal Information
    fullName: '',
    email: '',
    phone: '',
    dateOfBirth: '', // This field is not in your Farmer model, but we can keep it
    address: '',
    city: '',
    state: '',
    pincode: '',
    
    // Farm Details
    farmName: '',
    farmType: '',
    farmSize: '',
    
    // Loan Details
    loanAmount: '',
    loanPurpose: '',
    repaymentPeriod: '',
    interestRate: '12',
  });

  // --- FETCH LOGGED-IN FARMER DATA ---
  useEffect(() => {
    const fetchUser = async () => {
      try {
        // --- THIS IS FIX #1 ---
        // We tell fetch to include cookies for cross-origin requests
        const response = await fetch('/api/auth/me', { credentials: 'include' }); 
        
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error('API route not found. Is your server running?');
          }
          if (response.status === 401) {
             throw new Error('You must be logged in to apply. Redirecting...');
          }
          throw new Error('Could not fetch user profile.');
        }
        
        const data = await response.json();
        
        if (data.profile && data.profile.kycStatus !== 'Verified') {
          throw new Error('Your KYC must be verified before you can apply for a loan. Go to KYC Verification from the menu.');
        }

        if (data.profile) {
          // Set the farmer ID from the profile
          setFarmerId(data.profile._id); 
          
          // Pre-fill the form with data from the database
          setFormData(prev => ({
            ...prev,
            fullName: data.profile.fullName || '',
            email: data.profile.email || '',
            phone: data.profile.phone || '',
            // Pre-fill farm and location details
            farmName: data.profile.farmDetails?.farmName || '',
            farmType: data.profile.farmDetails?.farmType || '',
            farmSize: data.profile.farmDetails?.farmSize || '',
            address: data.profile.farmDetails?.location?.address || '',
            city: data.profile.farmDetails?.location?.city || '',
            state: data.profile.farmDetails?.location?.state || '',
            pincode: data.profile.farmDetails?.location?.pincode || '',
          }));
        } else {
           throw new Error('No farmer profile found for this user.');
        }

      } catch (err) {
        setError(err.message);
        if (err.message.includes('Redirecting')) {
          setTimeout(() => {
            window.location.href = '/login'; // Or your login route
          }, 2000);
        }
      }
    };

    fetchUser();
  }, []); // Runs once on component load

  // --- END OF FETCH SECTION ---


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // --- VALIDATION LOGIC ---
  const validateStep = () => {
    if (currentStep === 1) {
      // Check all fields for Step 1
      if (!formData.fullName || !formData.email || !formData.phone || !formData.address || !formData.city || !formData.state || !formData.pincode) {
        setError('Please fill out all required fields in Personal Information.');
        return false;
      }
    }
    
    if (currentStep === 2) {
      // Check all fields for Step 2
      if (!formData.farmName || !formData.farmType || !formData.farmSize) {
        setError('Please fill out all required fields in Farm Details.');
        return false;
      }
    }
    
    setError('');
    return true;
  };

  const nextStep = () => {
    if (currentStep < 3) {
      if (validateStep()) {
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  // --- END OF VALIDATION ---


  // --- MODIFIED handleSubmit FUNCTION ---
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Final validation for Step 3
    if (!formData.loanAmount || !formData.loanPurpose || !formData.repaymentPeriod) {
      setError('Please fill out all required fields in Loan Details.');
      return;
    }

    if (!farmerId) {
      setError('Could not find farmer ID. Please log in again.');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      // Step 1: UPDATE the Farmer Profile
      const farmerData = {
        fullName: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        farmDetails: {
          farmName: formData.farmName,
          farmType: formData.farmType,
          farmSize: parseFloat(formData.farmSize),
          location: {
            address: formData.address,
            city: formData.city,
            state: formData.state,
            country: 'India',
            pincode: formData.pincode
          }
        }
      };

      // --- THIS IS FIX #2 ---
      const farmerResponse = await fetch('/api/farmers/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(farmerData),
        credentials: 'include' // ADD THIS LINE
      });

      if (!farmerResponse.ok) {
        throw new Error('Failed to update farmer profile. Please check your details.');
      }
      
      // Step 2: Create Loan Application
      // Interest rate and due date are set by the server
      const loanData = {
        purpose: formData.loanPurpose,
        amount: parseFloat(formData.loanAmount),
        durationMonths: parseInt(formData.repaymentPeriod, 10),
      };

      // --- THIS IS FIX #3 ---
      const loanResponse = await fetch('/api/loans', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(loanData),
        credentials: 'include' // ADD THIS LINE
      });

      if (!loanResponse.ok) {
        const body = await loanResponse.json().catch(() => ({}));
        throw new Error(body.message || 'Failed to create loan application');
      }
      
      const loanResult = await loanResponse.json();
      setApplicationId(loanResult.loan?.loanId || loanResult.loan?._id); 
      setSubmitted(true);

    } catch (err) {
      console.error('Error submitting application:', err);
      setError(err.message || 'Failed to submit application. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // --- END OF handleSubmit ---


  const steps = [
    { number: 1, label: 'Personal Info' },
    { number: 2, label: 'Farm Details' },
    { number: 3, label: 'Loan Details' }
  ];

  if (submitted) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.successMessage}>
            <div style={styles.successIcon}>✅</div>
            <h2 style={styles.successTitle}>Application Submitted Successfully!</h2>
            <p style={styles.successText}>
              Your loan application has been submitted and is under review. 
              You will receive a notification once it's processed.
            </p>
            
            <div style={styles.successDetails}>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Application ID:</span>
                <span style={styles.detailValue}>{applicationId}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Loan Amount:</span>
                <span style={styles.detailValue}>Rs. {formData.loanAmount}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Purpose:</span>
                <span style={styles.detailValue}>{formData.loanPurpose}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Status:</span>
                <span style={styles.detailValue}>Pending Review</span>
              </div>
            </div>

            <button 
              style={styles.btnPrimary}
              onClick={() => window.location.href = '/dashboard'}
            >
              Go to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
    <Header_KYC />
    <div style={styles.container}>
      <div style={styles.header}>
        <h1 style={styles.headerTitle}>Apply for Loan</h1>
        <p style={styles.headerSubtitle}>Complete the form below to submit your loan application</p>
      </div>

      <div style={styles.card}>
        <div style={styles.progressSteps}>
          {steps.map((step, idx) => (
            <React.Fragment key={step.number}>
              <div style={styles.progressStep}>
                <div style={{
                  ...styles.stepCircle,
                  ...(currentStep >= step.number ? styles.stepCircleActive : {}),
                  ...(currentStep > step.number ? styles.stepCircleCompleted : {})
                }}>
                  {currentStep > step.number ? '✓' : step.number}
                </div>
                <span style={{
                  ...styles.stepLabel,
                  ...(currentStep === step.number ? styles.stepLabelActive : {})
                }}>
                  {step.label}
                </span>
              </div>
              {idx < steps.length - 1 && <div style={styles.stepConnector}></div>}
            </React.Fragment>
          ))}
        </div>

        {error && (
          <div style={styles.errorBox}>
            <strong>Error:</strong> {error}
          </div>
        )}

        {/* Show loading spinner while fetching user data */}
        {!farmerId && !error && (
          <div style={{textAlign: 'center', padding: '40px'}}>
            <p>Loading your profile...</p>
          </div>
        )}

        {/* Only show the form if we have a farmerId and no major error */}
        {farmerId && !error.includes('Redirecting') && !error.includes('API route not found') && (
          <form onSubmit={handleSubmit}>
            {/* Step 1: Personal Information */}
            {currentStep === 1 && (
              <div style={styles.formSection}>
                <h2 style={styles.sectionTitle}>Personal Information</h2>
                <div style={styles.infoBox}>
                  <div style={styles.infoBoxTitle}>ℹ️ Confirm Your Details</div>
                  <p style={styles.infoBoxText}>
                    This information is from your profile. Please update it if anything is incorrect.
                  </p>
                </div>

                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Full Name <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="text"
                      name="fullName"
                      style={styles.input}
                      value={formData.fullName}
                      onChange={handleInputChange}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Email Address <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="email"
                      name="email"
                      style={styles.input}
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="your.email@example.com"
                      required
                    />
                  </div>
                </div>

                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Phone Number <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="tel"
                      name="phone"
                      style={styles.input}
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+91 XXXXX XXXXX"
                      required
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Date of Birth
                    </label>
                    <input
                      type="date"
                      name="dateOfBirth"
                      style={styles.input}
                      value={formData.dateOfBirth}
                      onChange={handleInputChange}
                    />
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Address <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    name="address"
                    style={styles.input}
                    value={formData.address}
                    onChange={handleInputChange}
                    placeholder="Street address"
                    required
                  />
                </div>

                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      City <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="text"
                      name="city"
                      style={styles.input}
                      value={formData.city}
                      onChange={handleInputChange}
                      placeholder="City"
                      required
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      State <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="text"
                      name="state"
                      style={styles.input}
                      value={formData.state}
                      onChange={handleInputChange}
                      placeholder="State"
                      required
                    />
                  </div>
                </div>

                <div style={{...styles.formRow, ...styles.halfWidth}}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Pincode <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="text"
                      name="pincode"
                      style={styles.input}
                      value={formData.pincode}
                      onChange={handleInputChange}
                      placeholder="XXXXXX"
                      required
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Farm Details */}
            {currentStep === 2 && (
              <div style={styles.formSection}>
                <h2 style={styles.sectionTitle}>Farm Details</h2>
                <div style={styles.infoBox}>
                  <div style={styles.infoBoxTitle}>🌾 About Your Farm</div>
                  <p style={styles.infoBoxText}>
                    Provide details about your farm to help us understand your agricultural operations.
                  </p>
                </div>

                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Farm Name <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="text"
                      name="farmName"
                      style={styles.input}
                      value={formData.farmName}
                      onChange={handleInputChange}
                      placeholder="e.g., Green Valley Farm"
                      required
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Farm Type <span style={styles.required}>*</span>
                    </label>
                    <select
                      name="farmType"
                      style={styles.input}
                      value={formData.farmType}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select farm type</option>
                      <option value="Wheat">Wheat Farm</option>
                      <option value="Rice">Rice Farm</option>
                      <option value="Coffee">Coffee Farm</option>
                      <option value="Cotton">Cotton Farm</option>
                      <option value="Maize">Maize Farm</option>
                      <option value="Vegetable">Vegetable Farm</option>
                      <option value="Dairy">Dairy Farm</option>
                      <option value="Poultry">Poultry Farm</option>
                      <option value="Mixed">Mixed Farming</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Farm Size (in acres) <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="number"
                      name="farmSize"
                      style={styles.input}
                      value={formData.farmSize}
                      onChange={handleInputChange}
                      placeholder="e.g., 10"
                      required
                    />
                  </div>
                  
                  <div style={styles.formGroup}>
                    {/* Empty group for spacing */}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Loan Details */}
            {currentStep === 3 && (
              <div style={styles.formSection}>
                <h2 style={styles.sectionTitle}>Loan Details</h2>
                <div style={styles.infoBox}>
                  <div style={styles.infoBoxTitle}>💰 Loan Information</div>
                  <p style={styles.infoBoxText}>
                    Specify the loan amount you need and how you plan to use it.
                  </p>
                </div>

                <div style={styles.formRow}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Loan Amount (Rs.) <span style={styles.required}>*</span>
                    </label>
                    <input
                      type="number"
                      name="loanAmount"
                      style={styles.input}
                      value={formData.loanAmount}
                      onChange={handleInputChange}
                      placeholder="e.g., 50000"
                      required
                    />
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Repayment Period <span style={styles.required}>*</span>
                    </label>
                    <select
                      name="repaymentPeriod"
                      style={styles.input}
                      value={formData.repaymentPeriod}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select period</option>
                      <option value="3">3 Months</option>
                      <option value="6">6 Months</option>
                      <option value="12">12 Months</option>
                      <option value="24">24 Months</option>
                      <option value="36">36 Months</option>
                    </select>
                  </div>
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Loan Purpose <span style={styles.required}>*</span>
                  </label>
                  <select
                    name="loanPurpose"
                    style={styles.input}
                    value={formData.loanPurpose}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="">Select purpose</option>
                    <option value="Seeds & Equipment">Seeds & Equipment</option>
                    <option valueV="Irrigation System">Irrigation System</option>
                    <option value="Harvest Equipment">Harvest Equipment</option>
                    <option value="Fertilizers & Seeds">Fertilizers & Seeds</option>
                    <option value="Land Expansion">Land Expansion</option>
                    <option value="Greenhouse Construction">Greenhouse Construction</option>
                    <option value="Livestock Purchase">Livestock Purchase</option>
                    <option value="Farm Renovation">Farm Renovation</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div style={styles.formActions}>
              <button
                type="button"
                style={{
                  ...styles.btnSecondary,
                  ...(currentStep === 1 ? styles.btnDisabled : {})
                }}
                onClick={prevStep}
                disabled={currentStep === 1}
              >
                ← Previous
              </button>

              {currentStep < 3 ? (
                <button
                  type="button"
                  style={styles.btnPrimary}
                  onClick={nextStep}
                >
                  Next →
                </button>
              ) : (
                <button
                  type="submit"
                  style={{
                    ...styles.btnPrimary,
                    ...(isLoading ? styles.btnDisabled : {})
                  }}
                  disabled={isLoading}
                >
                  {isLoading ? 'Submitting...' : 'Submit Application'}
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
    </>
  );
};

// Styles remain the same
const styles = {
  container: {
    minHeight: '100vh',
    backgroundColor: '#f5f7fa',
    padding: '40px 20px',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  },
  header: {
    maxWidth: '900px',
    margin: '0 auto 30px',
    textAlign: 'center'
  },
  headerTitle: {
    fontSize: '32px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '8px'
  },
  headerSubtitle: {
    fontSize: '16px',
    color: '#718096'
  },
  card: {
    maxWidth: '900px',
    margin: '0 auto',
    backgroundColor: 'white',
    borderRadius: '12px',
    padding: 'clamp(20px, 5vw, 40px)',
    boxShadow: '0 4px 6px rgba(0,0,0,0.07)'
  },
  progressSteps: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '40px',
    position: 'relative'
  },
  progressStep: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    position: 'relative',
    flex: 1
  },
  stepConnector: {
    height: '2px',
    flex: 1,
    backgroundColor: '#e2e8f0',
    margin: '0 10px',
    marginBottom: '30px'
  },
  stepCircle: {
    width: '40px',
    height: '40px',
    borderRadius: '50%',
    backgroundColor: '#e2e8f0',
    color: '#718096',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: '600',
    marginBottom: '8px',
    transition: 'all 0.3s ease'
  },
  stepCircleActive: {
    backgroundColor: '#3b82f6',
    color: 'white'
  },
  stepCircleCompleted: {
    backgroundColor: '#10b981',
    color: 'white'
  },
  stepLabel: {
    fontSize: '12px',
    color: '#718096',
    fontWeight: '500',
    textAlign: 'center'
  },
  stepLabelActive: {
    color: '#3b82f6',
    fontWeight: '600'
  },
  formSection: {
    marginBottom: '30px'
  },
  sectionTitle: {
    fontSize: '24px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '20px'
  },
  infoBox: {
    backgroundColor: '#eff6ff',
    border: '1px solid #bfdbfe',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '24px'
  },
  infoBoxTitle: {
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: '8px'
  },
  infoBoxText: {
    fontSize: '14px',
    color: '#1e40af',
    margin: 0
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    border: '1px solid #fca5a5',
    borderRadius: '8px',
    padding: '16px',
    marginBottom: '20px',
    color: '#991b1b'
  },
  formRow: {
    display: 'grid',
    // Two columns on wide screens, one on phones
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '20px',
    marginBottom: '20px'
  },
  halfWidth: {
    gridTemplateColumns: '1fr'
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column'
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: '#374151',
    marginBottom: '8px'
  },
  required: {
    color: '#ef4444'
  },
  input: {
    padding: '12px',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '14px',
    transition: 'border-color 0.2s',
    outline: 'none',
    backgroundColor: 'white'
  },
  formActions: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '40px',
    paddingTop: '24px',
    borderTop: '1px solid #e5e7eb'
  },
  btnPrimary: {
    padding: '12px 32px',
    backgroundColor: '#3b82f6',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'background-color 0.2s'
  },
  btnSecondary: {
    padding: '12px 32px',
    backgroundColor: 'white',
    color: '#374151',
    border: '1px solid #d1d5db',
    borderRadius: '8px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  btnDisabled: {
    opacity: 0.5,
    cursor: 'not-allowed'
  },
  successMessage: {
    textAlign: 'center',
    padding: '40px 20px'
  },
  successIcon: {
    fontSize: '64px',
    marginBottom: '20px'
  },
  successTitle: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#1a202c',
    marginBottom: '12px'
  },
  successText: {
    fontSize: '16px',
    color: '#718096',
    marginBottom: '32px'
  },
  successDetails: {
    backgroundColor: '#f7fafc',
    border: '1px solid #e2e8f0',
    borderRadius: '8px',
    padding: '24px',
    marginBottom: '32px',
    textAlign: 'left'
  },
  detailRow: {
    display: 'flex',
    justifyContent: 'space-between',
    padding: '12px 0',
    borderBottom: '1px solid #e2e8f0'
  },
  detailLabel: {
    fontSize: '14px',
    color: '#718096',
    fontWeight: '500'
  },
  detailValue: {
    fontSize: '14px',
    color: '#1a202c',
    fontWeight: '600'
  }
};

export default LoanApplicationForm;