import React, { useState } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function UniversalPasswordReset() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Request reset, 2: Enter code, 3: Success
  const [formData, setFormData] = useState({
    username: '',
    resetCode: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [accountType, setAccountType] = useState('');

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    if (message) setMessage('');
  };

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!formData.username) {
      setMessage('Username or Student ID is required');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('${API_URL}/universal/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: formData.username }),
      });

      const data = await response.json();

      if (response.ok) {
        setEmail(data.email);
        setAccountType(data.accountType);
        setMessage(`Reset code sent to ${data.email} (${data.accountType} account)`);
        setStep(2);
      } else {
        setMessage(data.message || 'Failed to send reset code');
      }
    } catch (error) {
      console.error('Error requesting password reset:', error);
      setMessage('Error requesting password reset. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!formData.resetCode || !formData.newPassword || !formData.confirmPassword) {
      setMessage('All fields are required');
      setLoading(false);
      return;
    }

    if (formData.newPassword !== formData.confirmPassword) {
      setMessage('Passwords do not match');
      setLoading(false);
      return;
    }

    if (formData.newPassword.length < 6) {
      setMessage('Password must be at least 6 characters long');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('${API_URL}/universal/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          resetCode: formData.resetCode,
          newPassword: formData.newPassword
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage(`Password reset successfully! You can now login with your new password. (${data.accountType} account)`);
        setStep(3);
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

  const handleResendCode = () => {
    setStep(1);
    setFormData({
      username: formData.username,
      resetCode: '',
      newPassword: '',
      confirmPassword: ''
    });
    setMessage('');
  };

  const styles = {
    root: {
      backgroundColor: '#ecf0f1',
      minHeight: '100vh',
      fontFamily: "'Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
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
    resendButton: {
      padding: '8px 16px',
      fontSize: '14px',
      fontWeight: '500',
      border: '1px solid #2c3e50',
      borderRadius: '6px',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      backgroundColor: 'transparent',
      color: '#2c3e50',
      marginTop: '10px',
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
    backButton: {
      position: 'absolute',
      top: '20px',
      left: '20px',
      backgroundColor: '#2c3e50',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      padding: '12px',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background-color 0.3s ease',
      width: '44px',
      height: '44px',
    },
  };

  return (
    <div style={styles.root}>
      <button
        style={styles.backButton}
        onClick={handleBackToLogin}
        onMouseEnter={(e) => e.target.style.backgroundColor = '#34495e'}
        onMouseLeave={(e) => e.target.style.backgroundColor = '#2c3e50'}
        title="Back to Login"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>🔐 Reset Password</h1>
          <p style={styles.subtitle}>Reset password for any account (Admin, Teacher, or Student)</p>
        </div>

        {message && (
          <div style={{
            ...styles.message,
            ...(message.includes('successfully') ? styles.successMessage : styles.errorMessage)
          }}>
            {message}
          </div>
        )}

        {/* Step 1: Request Reset */}
        {step === 1 && (
          <form onSubmit={handleRequestReset} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label} htmlFor="username">
                Username or Student ID
              </label>
              <input
                type="text"
                id="username"
                name="username"
                placeholder="Enter admin username, teacher username, or student ID"
                value={formData.username}
                onChange={handleInputChange}
                style={styles.input}
                required
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e0e0e0';
                  e.target.style.boxShadow = 'none';
                }}
              />
              <small style={{ color: '#7f8c8d', fontSize: '12px' }}>
                Enter admin username, teacher username, or student ID (e.g., "2020202")
              </small>
            </div>
            <button 
              type="submit" 
              style={styles.button}
              disabled={loading}
            >
              {loading ? (
                <>
                  <div style={styles.loadingSpinner}></div>
                  Sending Reset Code...
                </>
              ) : (
                'Send Reset Code'
              )}
            </button>
          </form>
        )}

        {/* Step 2: Enter Code and New Password */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} style={styles.form}>
            <h3 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px' }}>
              Enter reset code and new password
            </h3>
            <div style={styles.formGroup}>
              <label style={styles.label} htmlFor="resetCode">
                Reset Code
              </label>
              <input
                type="text"
                id="resetCode"
                name="resetCode"
                placeholder="6-digit reset code"
                value={formData.resetCode}
                onChange={handleInputChange}
                style={styles.input}
                maxLength="6"
                required
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e0e0e0';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label} htmlFor="newPassword">
                New Password
              </label>
              <input
                type="password"
                id="newPassword"
                name="newPassword"
                placeholder="New Password"
                value={formData.newPassword}
                onChange={handleInputChange}
                style={styles.input}
                required
                minLength="6"
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e0e0e0';
                  e.target.style.boxShadow = 'none';
                }}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label} htmlFor="confirmPassword">
                Confirm New Password
              </label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                placeholder="Confirm New Password"
                value={formData.confirmPassword}
                onChange={handleInputChange}
                style={styles.input}
                required
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#e0e0e0';
                  e.target.style.boxShadow = 'none';
                }}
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
            <button 
              type="button"
              style={styles.resendButton}
              onClick={handleResendCode}
            >
              Resend Code
            </button>
          </form>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>✅</div>
            <h2 style={{ color: '#27ae60', marginBottom: '20px' }}>Password Reset Successful!</h2>
            <p style={{ color: '#2c3e50', marginBottom: '30px' }}>
              Your password has been reset successfully. You can now login with your new password.
            </p>
            <button 
              style={styles.button}
              onClick={handleBackToLogin}
            >
              Back to Login
            </button>
          </div>
        )}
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

export default UniversalPasswordReset;
