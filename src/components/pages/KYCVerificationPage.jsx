
import React from 'react';
import Header_KYC from '/src/components/global/Header_KYC.jsx';;
import { Footer } from '../global/Footer_KYC';
import { WhyKYCSection } from '../global/KYC_Farmer/WhyKycSection';
import { AlertBox } from '../global/KYC_Farmer/AlertBox';
import { KYCForm } from '../global/KYC_Farmer/KYCForm';

const KYCVerificationPage = () => {
  const styles = {
    app: {
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
      backgroundColor: '#f5f7fa',
      color: '#333',
    },
    main: {
      flex: 1,
      padding: '2rem 0',
    },
    container: {
      maxWidth: '900px',
      margin: '0 auto',
      padding: '0 2rem',
    },
    pageHeader: {
      marginBottom: '2rem',
    },
    title: {
      fontSize: '1.8rem',
      color: '#2c3e50',
      marginBottom: '0.5rem',
    },
    breadcrumb: {
      color: '#7f8c8d',
      fontSize: '0.9rem',
    },
    separator: {
      margin: '0 0.5rem',
    },
    current: {
      color: '#27ae60',
    },
  };

  return (
    <div style={styles.app}>
      <Header_KYC />
      
      <main style={styles.main}>
        <div style={styles.container}>
          <div style={styles.pageHeader}>
            <h1 style={styles.title}>📋 KYC Verification</h1>
            <div style={styles.breadcrumb}>
              <span>Home</span>
              <span style={styles.separator}>/</span>
              <span style={styles.current}>KYC Verification</span>
            </div>
          </div>

          <WhyKYCSection />
          
          <AlertBox
            title="Important Note"
            message="Please ensure all documents are clear and readable. Blurry or incomplete documents may delay your verification process."
          />
          
          <KYCForm />
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default KYCVerificationPage;