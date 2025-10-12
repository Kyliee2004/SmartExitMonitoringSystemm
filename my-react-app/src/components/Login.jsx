import React, { useState } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isActive, setIsActive] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      console.log('🔐 Login attempt started');
      console.log('📡 API URL:', API_URL);
      console.log('👤 Username:', username);
      
      // First, try to authenticate as a student
      console.log('🎓 Trying student login...');
      const studentResponse = await fetch(`${API_URL}/students/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      
      console.log('📥 Student response status:', studentResponse.status);

      if (studentResponse.ok) {
        // Student login successful
        const studentData = await studentResponse.json();
        localStorage.setItem('token', studentData.token);
        localStorage.setItem('userType', 'student');
        localStorage.setItem('userData', JSON.stringify(studentData.student));
        navigate('/student-home');
        return;
      }

      // If not a student, try to authenticate as a teacher
      const teacherResponse = await fetch(`${API_URL}/teachers/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (teacherResponse.ok) {
        // Teacher login successful
        const teacherData = await teacherResponse.json();
        localStorage.setItem('token', teacherData.token);
        localStorage.setItem('userType', 'teacher');
        localStorage.setItem('userData', JSON.stringify(teacherData.teacher));
        navigate('/teacher-home');
        return;
      }

      // Try admin login via backend API
      const adminResponse = await fetch(`${API_URL}/admins/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });

      if (adminResponse.ok) {
        // Admin login successful
        const adminData = await adminResponse.json();
        localStorage.setItem('token', adminData.token);
        localStorage.setItem('userType', 'admin');
        localStorage.setItem('userData', JSON.stringify(adminData.admin));
        navigate('/admin');
        return;
      }

      // Check if it's security account (hardcoded)
      if (username === 'security' && password === '12345') {
        localStorage.setItem('userType', 'security');
        localStorage.setItem('userData', JSON.stringify({
          username: 'security',
          role: 'Security Guard',
          loginTime: new Date().toISOString()
        }));
        navigate('/security-dashboard');
        return;
      }

      // If neither student, teacher, admin, nor security, show error
      console.log('❌ All login attempts failed');
      alert('Invalid credentials');
    } catch (error) {
      console.error('❌ Login error:', error);
      console.error('Error details:', error.message);
      alert(`Login failed: ${error.message}. Please check your internet connection and try again.`);
    }
  };

  const handleBack = () => {
    navigate('/');
  };

  const styles = {
    root: {
      backgroundImage: 'url("/bg.png")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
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
      padding: window.innerWidth <= 480 ? '20px 12px' : '40px 24px',
      width: window.innerWidth <= 480 ? '92%' : '90%',
      maxWidth: '450px',
      minWidth: window.innerWidth <= 480 ? '0' : '280px',
      zIndex: 1,
      boxSizing: 'border-box',
      margin: '0 auto',
    },
    title: {
      fontSize: 'var(--font-size-2xl)',
      fontWeight: 'var(--font-weight-semibold)',
      marginBottom: '30px',
      textAlign: 'center',
      color: '#333',
      cursor: 'pointer',
      transition: 'color 0.2s, transform 0.2s',
    },
    input: {
      width: '100%',
      padding: '15px',
      margin: '10px 0',
      borderRadius: '10px',
      border: '1px solid rgba(255,255,255,0.3)',
      fontSize: 'var(--font-size-base)',
      fontWeight: 'var(--font-weight-regular)',
      boxSizing: 'border-box',
      outline: 'none',
      transition: 'border-color 0.3s, box-shadow 0.3s',
      color: '#333',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      backdropFilter: 'blur(4px)',
      WebkitBackdropFilter: 'blur(4px)',
    },
    passwordContainer: {
      position: 'relative',
      width: '100%',
    },
    showPasswordContainer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'flex-start',
      gap: window.innerWidth <= 480 ? '6px' : '8px',
      marginTop: '10px',
      marginLeft: '2px',
      fontSize: window.innerWidth <= 480 ? '12px' : '14px',
      color: '#333',
      width: '100%',
      maxWidth: '100%',
      boxSizing: 'border-box',
      paddingRight: '0',
      marginRight: '0',
    },
    checkbox: {
      width: '16px',
      height: '16px',
      minWidth: '16px',
      cursor: 'pointer',
      accentColor: '#2193b0',
      flexShrink: 0,
    },
    checkboxLabel: {
      cursor: 'pointer',
      userSelect: 'none',
      fontSize: '14px',
      color: '#333',
      whiteSpace: 'nowrap',
      flex: '1',
    },
    button: {
      width: '100%',
      padding: '15px 20px',
      fontSize: 'var(--font-size-base)',
      fontWeight: 'var(--font-weight-semibold)',
      cursor: 'pointer',
      background: 'linear-gradient(90deg, #6dd5ed 0%, #2193b0 100%)',
      color: 'white',
      border: 'none',
      borderRadius: '10px',
      marginTop: '20px',
      boxShadow: '0 4px 16px rgba(44,62,80,0.08)',
      transition: 'background 0.2s, transform 0.2s, box-shadow 0.2s',
    },
    buttonActive: {
      background: 'linear-gradient(90deg, #2193b0 0%, #6dd5ed 100%)',
      transform: 'translateY(-2px)',
      boxShadow: '0 8px 24px rgba(44,62,80,0.15)',
    },
    forgotPasswordContainer: {
      textAlign: 'center',
      marginTop: '20px',
    },
    forgotPasswordLink: {
      background: 'transparent',
      border: 'none',
      color: '#6dd5ed',
      fontSize: '14px',
      cursor: 'pointer',
      textDecoration: 'underline',
      padding: '5px 10px',
      borderRadius: '5px',
      transition: 'all 0.2s',
    },
  };

  return (
    <div style={styles.root}>
      <style>
        {`
          .login-input:focus {
            border-color: rgba(109, 213, 237, 0.6);
            box-shadow: 0 0 0 3px rgba(109, 213, 237, 0.1);
          }
          .login-button:hover {
            background: linear-gradient(90deg, #2193b0 0%, #6dd5ed 100%);
            transform: translateY(-2px);
            box-shadow: 0 8px 24px rgba(44,62,80,0.15);
          }
          .clickable-title:hover {
            color: #2193b0;
            transform: translateY(-1px);
          }
          
          /* Mobile responsive styles */
          @media (max-width: 480px) {
            .glass-card-mobile {
              padding: 20px 12px !important;
              width: 92% !important;
              min-width: 0 !important;
              margin: 0 auto !important;
            }
            .login-title-mobile {
              font-size: 1.3rem !important;
              margin-bottom: 20px !important;
            }
            .login-input {
              padding: 12px !important;
              font-size: 16px !important;
            }
            .show-password-container {
              gap: 6px !important;
              padding-right: 0 !important;
              margin-right: 0 !important;
              width: 100% !important;
              max-width: 100% !important;
            }
            .show-password-container label {
              font-size: 12px !important;
              flex: 1 !important;
              word-wrap: break-word !important;
            }
          }
        `}
      </style>

      {/* Overlay and Glass Card */}
      <div style={styles.overlay}></div>
      <div style={styles.glassCard} className="glass-card-mobile">
        <h2 
          style={styles.title}
          className="clickable-title login-title-mobile"
          onClick={handleBack}
        >
          Smart Exit Monitoring System
        </h2>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="login-input"
          style={styles.input}
        />
        <div style={styles.passwordContainer}>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="login-input"
            style={styles.input}
          />
          <div style={styles.showPasswordContainer} className="show-password-container">
            <input
              type="checkbox"
              id="showPassword"
              checked={showPassword}
              onChange={(e) => setShowPassword(e.target.checked)}
              style={styles.checkbox}
            />
            <label htmlFor="showPassword" style={styles.checkboxLabel}>
              Show Password
            </label>
          </div>
        </div>
        <button
          onClick={handleLogin}
          className="login-button"
          style={{ ...styles.button, ...(isActive ? styles.buttonActive : {}) }}
          onMouseDown={() => setIsActive(true)}
          onMouseUp={() => setIsActive(false)}
          onMouseLeave={() => setIsActive(false)}
        >
          Log In
        </button>
        
        {/* Forgot Password Link */}
        <div style={styles.forgotPasswordContainer}>
          <button
            onClick={() => navigate('/forgot-password')}
            style={styles.forgotPasswordLink}
            title="Reset Your Password"
          >
            Forgot Password?
          </button>
        </div>
      </div>
    </div>
  );
}

export default Login;
