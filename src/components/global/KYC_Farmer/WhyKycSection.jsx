
import React from 'react';
import { CheckCircle, Shield, Zap } from 'lucide-react';

export const WhyKYCSection = () => {
  const features = [
    {
      icon: CheckCircle,
      title: 'Verified Identity',
      description: 'Helps establish trust between farmers and lenders'
    },
    {
      icon: Zap,
      title: 'Faster Approvals',
      description: 'Verified farmers receive faster loan approvals'
    },
    {
      icon: Shield,
      title: 'Secure Platform',
      description: 'Protects all users from fraud and misuse'
    }
  ];

  const styles = {
    section: {
      background: 'white',
      padding: '2rem',
      borderRadius: '12px',
      marginBottom: '1.5rem',
      boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
    },
    title: {
      fontSize: '1.4rem',
      color: '#2c3e50',
      marginBottom: '0.5rem',
    },
    subtitle: {
      color: '#7f8c8d',
      marginBottom: '1.5rem',
    },
    features: {
      display: 'grid',
      gridTemplateColumns: 'repeat(3, 1fr)',
      gap: '1.5rem',
    },
    feature: {
      textAlign: 'left',
    },
    icon: {
      color: '#3498db',
      width: '32px',
      height: '32px',
      marginBottom: '0.5rem',
    },
    featureTitle: {
      fontSize: '1rem',
      color: '#2c3e50',
      marginBottom: '0.5rem',
    },
    featureText: {
      color: '#7f8c8d',
      fontSize: '0.9rem',
    },
  };

  return (
    <section style={styles.section}>
      <h2 style={styles.title}>Why KYC is Important</h2>
      <p style={styles.subtitle}>
        Completing your KYC (Know Your Customer) verification helps us ensure 
        the security of our platform and enables you to access loans.
      </p>
      
      <div style={styles.features}>
        {features.map((feature, index) => (
          <div key={index} style={styles.feature}>
            <feature.icon style={styles.icon} />
            <h3 style={styles.featureTitle}>{feature.title}</h3>
            <p style={styles.featureText}>{feature.description}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
