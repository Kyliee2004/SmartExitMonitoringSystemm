import React, { useState } from 'react';
import API_URL from '../config';
import { useLocation, useNavigate } from 'react-router-dom';

function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const username = queryParams.get('username');
  const accountType = queryParams.get('accountType');

  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (newPassword !== confirmPassword) {
      setMessage('Passwords do not match');
      setLoading(false);
      return;
    }

    let url = '';
    if (accountType === 'student') {
      url = `${API_URL}/students/reset-password`;
    } else if (accountType === 'teacher') {
      url = `${API_URL}/teachers/reset-password`;
    } else if (accountType === 'admin') {
      url = `${API_URL}/admin/reset-password`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, resetCode, newPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage('Password reset successfully! You can now log in with your new password.');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setMessage(data.message || 'Failed to reset password');
      }
    } catch (error) {
      console.error('Error resetting password:', error);
      setMessage('Error resetting password. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleBackToLogin = () => {
    navigate('/login');
  };

  const styles = {
    root: {
      backgroundColor: '#ecf0f1',
      minHeight: '100vh',
      fontFamily: "'Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 20px 20px 20px', // extra top padding for fixed back bar
      position: 'relative',
    },
    container: {
      backgroundColor: 'white',
      borderRadius: '15px',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
      padding: '40px',
      maxWidth: '500px',
      width: '100%',
      border: '1px solid #e0e0e0',
    },
    header: {
      textAlign: 'center',
      marginBottom: '30px',
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#2c3e50',
      margin: '0 0 10px 0',
    },
    subtitle: {
      fontSize: '16px',
      color: '#7f8c8d',
      margin: 0,
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
    label: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#2c3e50',
    },
    input: {
      padding: '12px 16px',
      fontSize: '16px',
      border: '2px solid #e0e0e0',
      borderRadius: '8px',
      outline: 'none',
      transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
      backgroundColor: '#ffffff',
      color: '#333333',
    },
    passwordContainer: {
      position: 'relative',
      width: '100%',
    },
    eyeIcon: {
      position: 'absolute',
      top: '50%',
      right: '16px',
      transform: 'translateY(-50%)',
      cursor: 'pointer',
    },
    button: {
      padding: '12px 20px',
      fontSize: '16px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      backgroundColor: '#2c3e50',
      color: 'white',
    },
    message: {
      padding: '12px 16px',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      textAlign: 'center',
      marginBottom: '20px',
    },
    successMessage: {
      backgroundColor: '#d4edda',
      color: '#155724',
      border: '1px solid #c3e6cb',
    },
    errorMessage: {
      backgroundColor: '#f8d7da',
      color: '#721c24',
      border: '1px solid #f5c6cb',
    },
    loadingSpinner: {
      width: '20px',
      height: '20px',
      border: '2px solid #ffffff',
      borderTop: '2px solid transparent',
      borderRadius: '50%',
      animation: 'spin 1s linear infinite',
    },
    backBar: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      height: '56px',
      backgroundColor: '#2c3e50',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      padding: '0 20px',
      boxSizing: 'border-box',
      zIndex: 10,
    },
    backButton: {
      backgroundColor: 'transparent',
      color: 'white',
      border: 'none',
      borderRadius: '999px',
      padding: 0,
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background-color 0.2s ease, transform 0.1s ease',
      width: '40px',
      height: '40px',
    },
  };

  return (
    <div style={styles.root}>
      <div style={styles.backBar}>
        <button
          style={styles.backButton}
          onClick={handleBackToLogin}
          title="Back to Login"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      </div>

      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>🔐 Reset Password</h1>
          <p style={styles.subtitle}>Enter the reset code and your new password</p>
        </div>

        {message && (
          <div style={{
            ...styles.message,
            ...(message.includes('successfully') ? styles.successMessage : styles.errorMessage)
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleResetPassword} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="resetCode">Reset Code</label>
            <input
              type="text"
              id="resetCode"
              placeholder="6-digit reset code"
              value={resetCode}
              onChange={(e) => setResetCode(e.target.value)}
              style={styles.input}
              maxLength="6"
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="newPassword">New Password</label>
            <input
              type="password"
              id="newPassword"
              placeholder="New Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={styles.input}
              required
              minLength="6"
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="confirmPassword">Confirm New Password</label>
            <input
              type="password"
              id="confirmPassword"
              placeholder="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              style={styles.input}
              required
            />
          </div>
          <button 
            type="submit" 
            style={styles.button}
            disabled={loading}
          >
            {loading ? (
              <>
                <div style={styles.loadingSpinner}></div>
                Resetting...
              </>
            ) : (
              'Reset Password'
            )}
          </button>
        </form>
      </div>

      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
}

export default ResetPassword;
