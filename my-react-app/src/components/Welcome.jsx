import React from 'react';
import { useNavigate } from 'react-router-dom';

function Welcome() {
  const navigate = useNavigate();

  const handleStart = () => navigate('/login');

  const styles = {
    root: {
      backgroundImage: 'url("/src/assets/images/bg.png")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
      position: 'relative',
    },
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(120deg, rgba(44,62,80,0.7), rgba(52,152,219,0.3))',
      zIndex: 0,
    },
    glassCard: {
      background: 'rgba(255,255,255,0.18)',
      borderRadius: '24px',
      boxShadow: '0 8px 32px 0 rgba(31,38,135,0.37)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      border: '1px solid rgba(255,255,255,0.18)',
      padding: '48px 32px',
      maxWidth: '1000px',
      width: '90vw',
      zIndex: 1,
    },
    title: {
      fontSize: 'var(--font-size-2xl)',
      fontWeight: 'var(--font-weight-semibold)',
      marginBottom: '40px',
      color: '#333',
    },
    logoContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      width: '100%',
      marginBottom: '40px',
    },
    logo: {
      width: '100px',
      height: '100px',
      objectFit: 'contain',
    },
    titleSection: {
      flex: 1,
      textAlign: 'center',
      margin: '0 20px',
    },
    mainTitle: {
      fontSize: 'var(--font-size-2xl)',
      fontWeight: 'var(--font-weight-semibold)',
      lineHeight: 'var(--line-height-tight)',
      color: '#333',
      margin: 0,
    },
    startButton: {
      padding: '15px 30px',
      fontSize: 'var(--font-size-lg)',
      fontWeight: 'var(--font-weight-semibold)',
      cursor: 'pointer',
      background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, rgba(255,255,255,0.1) 100%)',
      color: '#2c3e50',
      border: '1px solid rgba(255,255,255,0.4)',
      borderRadius: '10px',
      boxShadow: '0 4px 16px rgba(44,62,80,0.08)',
      transition: 'background 0.2s, transform 0.2s, box-shadow 0.2s',
      marginTop: '20px',
      backdropFilter: 'blur(4px)',
      WebkitBackdropFilter: 'blur(4px)',
    },
  };

  return (
    <div style={styles.root}>
      <style>
        {`
          .welcome-start-button:hover {
            background: linear-gradient(135deg, rgba(255,255,255,0.4) 0%, rgba(255,255,255,0.2) 100%);
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(44,62,80,0.15);
            border: 1px solid rgba(255,255,255,0.6);
          }
        `}
      </style>

      {/* Overlay and Glass Card */}
      <div style={styles.overlay}></div>
      <div style={styles.glassCard}>
        <div style={styles.logoContainer}>
          <img
            src="/src/assets/images/sems-logo.png"
            alt="SEMS Logo"
            style={styles.logo}
          />
          <div style={styles.titleSection}>
            <div style={styles.mainTitle}>
              Smart Exit Monitoring System of Consolatrix College of Toledo City
            </div>
          </div>
          <img
            src="/src/assets/images/school-logo.png"
            alt="School Logo"
            style={styles.logo}
          />
        </div>
        <button 
          onClick={handleStart} 
          className="welcome-start-button"
          style={styles.startButton}
        >
          Start
        </button>
      </div>
    </div>
  );
}

export default Welcome;
