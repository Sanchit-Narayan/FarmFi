import React from 'react';

export default function Footer() {
  const styles = {
    footer: {
      backgroundColor: '#1a252f',
      color: 'white',
      padding: '3rem 0 1rem',
      marginTop: '4rem',
    },
    content: {
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '0 2rem',
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr',
      gap: '3rem',
      marginBottom: '2rem',
    },
    logo: {
      display: 'flex',
      alignItems: 'center',
      gap: '0.5rem',
      fontSize: '1.3rem',
      fontWeight: 'bold',
      marginBottom: '1rem',
    },
    logoIcon: {
      backgroundColor: '#27ae60',
      width: '36px',
      height: '36px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    tagline: {
      color: '#95a5a6',
      fontSize: '0.9rem',
      marginBottom: '1rem',
    },
    socialLinks: {
      display: 'flex',
      gap: '1rem',
    },
    socialLink: {
      width: '36px',
      height: '36px',
      backgroundColor: '#34495e',
      color: 'white',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: '6px',
      textDecoration: 'none',
    },
    heading: {
      marginBottom: '1rem',
      fontSize: '1.1rem',
    },
    list: {
      listStyle: 'none',
      padding: 0,
      margin: 0,
    },
    listItem: {
      marginBottom: '0.5rem',
      color: '#95a5a6',
      fontSize: '0.9rem',
    },
    link: {
      color: '#95a5a6',
      textDecoration: 'none',
      fontSize: '0.9rem',
    },
    bottom: {
      textAlign: 'center',
      paddingTop: '2rem',
      borderTop: '1px solid #34495e',
      maxWidth: '1200px',
      margin: '0 auto',
      padding: '2rem 2rem 0',
    },
    bottomText: {
      color: '#95a5a6',
      fontSize: '0.85rem',
    },
  };

  return (
    <footer style={styles.footer}>
      <div style={styles.content}>
        <div>
          <div style={styles.logo}>
            <div style={styles.logoIcon}>🌾</div>
            <span>FarmFi</span>
          </div>
          <p style={styles.tagline}>
            Connecting farmers with lenders through secure, tokenized microloans
          </p>
          <div style={styles.socialLinks}>
            <a href="#" style={styles.socialLink}>f</a>
            <a href="#" style={styles.socialLink}>𝕏</a>
            <a href="#" style={styles.socialLink}>in</a>
          </div>
        </div>
        
        <div>
          <h4 style={styles.heading}>Quick Links</h4>
          <ul style={styles.list}>
            <li style={styles.listItem}><a href="#" style={styles.link}>Home</a></li>
            <li style={styles.listItem}><a href="#" style={styles.link}>About Us</a></li>
            <li style={styles.listItem}><a href="#" style={styles.link}>How it Works</a></li>
            <li style={styles.listItem}><a href="#" style={styles.link}>FAQ</a></li>
            <li style={styles.listItem}><a href="#" style={styles.link}>Contact</a></li>
          </ul>
        </div>
        
        <div>
          <h4 style={styles.heading}>Contact Us</h4>
          <ul style={styles.list}>
            <li style={styles.listItem}>📍 123 Farming Lane, Rural District</li>
            <li style={styles.listItem}>📞 +1 (555) 123-4567</li>
            <li style={styles.listItem}>✉️ support@farmfi.com</li>
          </ul>
        </div>
      </div>
      
      <div style={styles.bottom}>
        <p style={styles.bottomText}>© 2025 · FarmFi. All rights reserved.</p>
      </div>
    </footer>
  );
};
