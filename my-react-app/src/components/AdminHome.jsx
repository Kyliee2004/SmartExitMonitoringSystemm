import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import approvalLogo from '/src/assets/images/approval-logo.png';
import dashboardLogo from '/src/assets/images/dashboard-logo.png';
import studentsLogo from '/src/assets/images/students-logo.png';
import schoolLogo from '/src/assets/images/school-logo.png';

function AdminHome() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    // Update time every second
    const timeInterval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => {
      clearInterval(timeInterval);
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const styles = {
    header: {
      backgroundColor: '#2c3e50',
      color: 'white',
      padding: '20px 40px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      width: '100vw',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 100,
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
    },
    headerTitle: {
      fontSize: 'var(--font-size-2xl)',
      fontWeight: 'var(--font-weight-bold)',
      margin: 0,
      color: 'white',
    },
    headerSubtitle: {
      fontSize: 'var(--font-size-sm)',
      fontWeight: 'var(--font-weight-regular)',
      opacity: 0.8,
      margin: '5px 0 0 0',
      color: 'white',
    },
    headerRight: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
    },
    time: {
      fontSize: 'var(--font-size-base)',
      fontWeight: 'var(--font-weight-regular)',
      marginRight: '10px',
    },
    profileButton: {
      padding: '10px',
      background: 'rgba(255, 255, 255, 0.1)',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background 0.2s, transform 0.2s',
      marginRight: '10px',
    },
    logoutButton: {
      padding: '10px 15px',
      background: '#f44336',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: 'var(--font-size-base)',
      fontWeight: 'var(--font-weight-bold)',
      transition: 'background 0.2s',
    },
    root: {
      backgroundImage: 'url("/src/assets/images/bg.png")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      position: 'relative',
      paddingTop: '100px', // To avoid content under header
    },
    container: {
      backgroundColor: 'rgba(255, 255, 255, 0)',
      padding: '40px 10px',
      borderRadius: '15px',
      width: '100%',
      maxWidth: '900px',
      marginTop: '40px',
      boxSizing: 'border-box',
    },
    title: {
      fontSize: 'var(--font-size-2xl)',
      fontWeight: 'var(--font-weight-semibold)',
      marginBottom: '20px',
    },
    buttonContainer: {
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '18px',
      marginTop: '20px',
    },
    buttonWrapper: {
      textAlign: 'center',
      backgroundColor: '#f0f0f0',
      borderRadius: '10px',
      padding: '16px',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
      width: '140px',
      minWidth: '120px',
      maxWidth: '180px',
      height: '150px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      flex: '1 1 140px',
      transition: 'transform 0.2s, box-shadow 0.2s',
      boxShadow: '0 4px 16px rgba(44,62,80,0.08)',
    },
    button: {
      padding: '8px 0',
      fontSize: 'var(--font-size-sm)',
      fontWeight: 'var(--font-weight-semibold)',
      cursor: 'pointer',
      background: 'linear-gradient(90deg, #6dd5ed 0%, #2193b0 100%)',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      width: '100%',
      textAlign: 'center',
      marginTop: '10px',
      transition: 'background 0.2s, transform 0.2s',
    },
    logo: {
      marginBottom: '8px',
      height: '64px',   // Increased from 50px to 64px
      width: '64px',    // Increased from auto to 64px
      objectFit: 'contain',
      display: 'block',
      marginLeft: 'auto',
      marginRight: 'auto',
    },
    profileSection: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '15px',
      marginBottom: '30px',
      padding: '20px',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: '10px',
      flexWrap: 'wrap',
    },
    profilePicture: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #4a90e2',
    },
    defaultProfilePicture: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      backgroundColor: '#f0f0f0',
      border: '3px solid #4a90e2',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '40px',
      color: '#666',
    },
    welcomeText: {
      textAlign: 'left',
    },
    welcomeTitle: {
      fontSize: 'var(--font-size-xl)',
      fontWeight: 'var(--font-weight-semibold)',
      marginBottom: '5px',
      color: '#333',
    },
    welcomeSubtitle: {
      fontSize: 'var(--font-size-sm)',
      fontWeight: 'var(--font-weight-regular)',
      color: '#666',
      margin: 0,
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
      margin: 'auto',
      marginTop: '120px',
      background: 'rgba(255,255,255,0.18)',
      borderRadius: '24px',
      boxShadow: '0 8px 32px 0 rgba(31,38,135,0.37)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      border: '1px solid rgba(255,255,255,0.18)',
      padding: '48px 32px',
      maxWidth: '800px',
      width: '90vw',
      zIndex: 1,
    },
  };

  return (
    <div style={styles.root}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.headerTitle}>SEMS Admin Portal</span>
          <span style={styles.headerSubtitle}>Consolatrix College of Toledo City, Inc.</span>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.time}>{currentTime.toLocaleString()}</span>
          <button
            className="profile-button"
            style={styles.profileButton}
            onClick={() => navigate('/change-password')}
            title="Change Password"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
      <style>
        {`
          .admin-button-wrapper:hover {
            transform: translateY(-4px) scale(1.04);
            box-shadow: 0 8px 24px rgba(44,62,80,0.15);
          }
          .admin-button-wrapper button:hover {
            background: linear-gradient(90deg, #2193b0 0%, #6dd5ed 100%);
            color: #fff;
          }
          .profile-button:hover {
            background: rgba(255, 255, 255, 0.2) !important;
            transform: scale(1.05);
          }
        `}
      </style>
      {/* Overlay and Glass Card */}
      <div style={styles.overlay}></div>
      <div style={styles.glassCard}>
        <h1 style={styles.title}>Smart Exit Monitoring System</h1>
        <div style={styles.profileSection}>
          <div style={styles.defaultProfilePicture}>
            👨‍💼
          </div>
          <div style={styles.welcomeText}>
            <p style={styles.welcomeTitle}>Welcome, Administrator!</p>
            <p style={styles.welcomeSubtitle}>Manage student accounts and exit requests</p>
          </div>
        </div>
        <div style={styles.buttonContainer}>
          <div className="admin-button-wrapper" style={styles.buttonWrapper}>
            <img src={approvalLogo} alt="Approval Page" style={styles.logo} />
            <button
              style={styles.button}
              onClick={() => navigate('/approval')}
            >
              Approval Page
            </button>
          </div>
          <div className="admin-button-wrapper" style={styles.buttonWrapper}>
            <img src={dashboardLogo} alt="Dashboards" style={styles.logo} />
            <button
              style={styles.button}
              onClick={() => navigate('/dashboard')}
            >
              Dashboards
            </button>
          </div>
          <div className="admin-button-wrapper" style={styles.buttonWrapper}>
            <img src={studentsLogo} alt="Students List" style={styles.logo} />
            <button
              style={styles.button}
              onClick={() => navigate('/students')}
            >
              Students List
            </button>
          </div>
          <div className="admin-button-wrapper" style={styles.buttonWrapper}>
            <img src={schoolLogo} alt="Teachers List" style={styles.logo} />
            <button
              style={styles.button}
              onClick={() => navigate('/teachers')}
            >
              Teachers List
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminHome;
