import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminPasswordReset() {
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
      setMessage('Username is required');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/admin/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: formData.username }),
      });

      const data = await response.json();

      if (response.ok) {
        setEmail(data.email);
        setMessage(`Reset code sent to ${data.email}`);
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
      const response = await fetch('http://localhost:5000/admin/reset-password', {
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
        setMessage('Password reset successfully! You can now login with your new password.');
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
      backgroundImage: 'url("/src/assets/images/bg.png")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontFamily: "'Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
      padding: '20px',
    },
    overlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      zIndex: 1,
    },
    glassCard: {
      position: 'relative',
      zIndex: 2,
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(10px)',
      borderRadius: '20px',
      padding: '40px',
      maxWidth: '500px',
      width: '100%',
      boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
      border: '1px solid rgba(255, 255, 255, 0.2)',
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#2c3e50',
      textAlign: 'center',
      marginBottom: '30px',
      cursor: 'pointer',
    },
    form: {
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    },
    input: {
      padding: '15px 20px',
      fontSize: '16px',
      border: '2px solid #e0e0e0',
      borderRadius: '10px',
      outline: 'none',
      transition: 'border-color 0.3s, box-shadow 0.3s',
      backgroundColor: 'rgba(255, 255, 255, 0.8)',
    },
    button: {
      padding: '15px 30px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      background: 'linear-gradient(90deg, #6dd5ed 0%, #2193b0 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      marginTop: '10px',
      boxShadow: '0 4px 16px rgba(44,62,80,0.08)',
      transition: 'background 0.2s, transform 0.2s, box-shadow 0.2s',
    },
    backButton: {
      position: 'absolute',
      top: '20px',
      left: '20px',
      padding: '10px 15px',
      background: 'transparent',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: 'bold',
      transition: 'background 0.2s',
      zIndex: 3,
    },
    message: {
      padding: '15px',
      borderRadius: '10px',
      marginBottom: '20px',
      textAlign: 'center',
      fontSize: '14px',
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
    infoMessage: {
      backgroundColor: '#d1ecf1',
      color: '#0c5460',
      border: '1px solid #bee5eb',
    },
    stepIndicator: {
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '30px',
    },
    step: {
      width: '30px',
      height: '30px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 10px',
      fontSize: '14px',
      fontWeight: 'bold',
    },
    activeStep: {
      backgroundColor: '#6dd5ed',
      color: 'white',
    },
    completedStep: {
      backgroundColor: '#27ae60',
      color: 'white',
    },
    inactiveStep: {
      backgroundColor: '#e0e0e0',
      color: '#666',
    },
    resendButton: {
      background: 'transparent',
      color: '#6dd5ed',
      border: '1px solid #6dd5ed',
      padding: '10px 20px',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
      marginTop: '10px',
    },
  };

  return (
    <div style={styles.root}>
      <style>
        {`
          .form-input:focus {
            border-color: rgba(109, 213, 237, 0.6);
            box-shadow: 0 0 0 3px rgba(109, 213, 237, 0.1);
          }
          .submit-button:hover:not(:disabled) {
            background: linear-gradient(90deg, #2193b0 0%, #6dd5ed 100%);
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(44,62,80,0.15);
          }
          .submit-button:disabled {
            opacity: 0.6;
            cursor: not-allowed;
          }
          .back-button:hover {
            background: rgba(255,255,255,0.1);
          }
        `}
      </style>

      {/* Back Button */}
      <button 
        style={styles.backButton} 
        className="back-button"
        onClick={handleBackToLogin}
        title="Back to Login"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Overlay and Glass Card */}
      <div style={styles.overlay}></div>
      <div style={styles.glassCard}>
        <h1 style={styles.title}>Admin Password Reset</h1>
        
        {/* Step Indicator */}
        <div style={styles.stepIndicator}>
          <div style={{
            ...styles.step,
            ...(step >= 1 ? (step > 1 ? styles.completedStep : styles.activeStep) : styles.inactiveStep)
          }}>
            1
          </div>
          <div style={{
            ...styles.step,
            ...(step >= 2 ? (step > 2 ? styles.completedStep : styles.activeStep) : styles.inactiveStep)
          }}>
            2
          </div>
          <div style={{
            ...styles.step,
            ...(step >= 3 ? styles.activeStep : styles.inactiveStep)
          }}>
            3
          </div>
        </div>

        {/* Message Display */}
        {message && (
          <div style={{
            ...styles.message,
            ...(message.includes('successfully') ? styles.successMessage : 
                message.includes('Error') || message.includes('Failed') ? styles.errorMessage : 
                styles.infoMessage)
          }}>
            {message}
          </div>
        )}

        {/* Step 1: Request Reset */}
        {step === 1 && (
          <form onSubmit={handleRequestReset} style={styles.form}>
            <h3 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px' }}>
              Enter your admin username
            </h3>
            <input
              type="text"
              name="username"
              placeholder="Admin Username"
              value={formData.username}
              onChange={handleInputChange}
              className="form-input"
              style={styles.input}
              required
            />
            <button 
              type="submit" 
              className="submit-button"
              style={styles.button}
              disabled={loading}
            >
              {loading ? 'Sending...' : 'Send Reset Code'}
            </button>
          </form>
        )}

        {/* Step 2: Enter Code and New Password */}
        {step === 2 && (
          <form onSubmit={handleResetPassword} style={styles.form}>
            <h3 style={{ textAlign: 'center', color: '#2c3e50', marginBottom: '20px' }}>
              Enter reset code and new password
            </h3>
            <input
              type="text"
              name="resetCode"
              placeholder="6-digit reset code"
              value={formData.resetCode}
              onChange={handleInputChange}
              className="form-input"
              style={styles.input}
              maxLength="6"
              required
            />
            <input
              type="password"
              name="newPassword"
              placeholder="New Password"
              value={formData.newPassword}
              onChange={handleInputChange}
              className="form-input"
              style={styles.input}
              required
            />
            <input
              type="password"
              name="confirmPassword"
              placeholder="Confirm New Password"
              value={formData.confirmPassword}
              onChange={handleInputChange}
              className="form-input"
              style={styles.input}
              required
            />
            <button 
              type="submit" 
              className="submit-button"
              style={styles.button}
              disabled={loading}
            >
              {loading ? 'Resetting...' : 'Reset Password'}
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
            <h3 style={{ color: '#27ae60', marginBottom: '20px' }}>
              Password Reset Successful!
            </h3>
            <p style={{ color: '#2c3e50', marginBottom: '30px' }}>
              You can now login with your new password.
            </p>
            <button 
              onClick={handleBackToLogin}
              style={styles.button}
            >
              Back to Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminPasswordReset;
