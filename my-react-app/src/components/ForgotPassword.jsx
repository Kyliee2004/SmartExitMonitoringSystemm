import React, { useState } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function ForgotPassword() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [accountType, setAccountType] = useState('student');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRequestReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    if (!username) {
      setMessage('Username is required');
      setLoading(false);
      return;
    }

    let url = '';
    if (accountType === 'student') {
      url = `${API_URL}/students/forgot-password`;
    } else if (accountType === 'teacher') {
      url = `${API_URL}/teachers/forgot-password`;
    } else if (accountType === 'admin') {
      url = `${API_URL}/admin/forgot-password`;
    }

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username }),
      });

      const data = await response.json();

      if (response.ok) {
        navigate(`/reset-password?username=${username}&accountType=${accountType}`);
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
    select: {
      padding: '12px 16px',
      fontSize: '16px',
      border: '2px solid #e0e0e0',
      borderRadius: '8px',
      outline: 'none',
      transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
      backgroundColor: '#2c3e50',
      color: 'white',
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
          <h1 style={styles.title}>🔐 Forgot Password</h1>
          <p style={styles.subtitle}>Request a password reset for your account</p>
        </div>

        {message && (
          <div style={{
            ...styles.message,
            ...styles.errorMessage
          }}>
            {message}
          </div>
        )}

        <form onSubmit={handleRequestReset} style={styles.form}>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="username">Username</label>
            <input
              type="text"
              id="username"
              placeholder="Enter your username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              style={styles.input}
              required
            />
          </div>
          <div style={styles.formGroup}>
            <label style={styles.label} htmlFor="accountType">Account Type</label>
            <select id="accountType" value={accountType} onChange={(e) => setAccountType(e.target.value)} style={styles.select}>
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
            </select>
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

export default ForgotPassword;
