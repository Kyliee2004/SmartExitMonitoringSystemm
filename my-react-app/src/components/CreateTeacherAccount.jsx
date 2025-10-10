import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function CreateTeacherAccount() {
  const navigate = useNavigate();
  const [teacherID, setTeacherID] = useState('');
  const [firstName, setFirstName] = useState('');
  const [middleName, setMiddleName] = useState('');
  const [lastName, setLastName] = useState('');
  const [course, setCourse] = useState('');
  const [yearLevel, setYearLevel] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    setIsSubmitting(true);
    setError('');
    
    try {
      console.log('Submitting teacher account creation...');
      
      // First create the teacher account
      const response = await fetch('http://localhost:5000/teachers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          teacherID,
          firstName,
          middleName,
          lastName,
          email,
          password,
          contactNumber,
          address,
          username,
          department: yearLevel, // Use selected department (College/Highschool)
          position: course,      // 'position' should be BSIT/ENTREP/BSHM/EDUC
        }),
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log('Teacher created successfully:', data);
        
        // If there's a selected image, upload it
        if (selectedImage) {
          await uploadProfilePicture(data.teacherID);
        }
        
        alert('Teacher account created successfully!');
        
        // Reset form
        setTeacherID('');
        setFirstName('');
        setMiddleName('');
        setLastName('');
        setCourse('');
        setYearLevel('');
        setContactNumber('');
        setEmail('');
        setUsername('');
        setPassword('');
        setAddress('');
        setSelectedImage(null);
        setImagePreview(null);
        
        // Navigate back to teachers list
        navigate('/teachers');
      } else {
        const errorData = await response.json();
        console.error('Failed to create teacher:', errorData);
        setError(`Failed to create teacher account: ${errorData.message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error creating teacher account:', error);
      setError('Error creating teacher account. Please check if the backend server is running and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const uploadProfilePicture = async (teacherID) => {
    try {
      const formData = new FormData();
      formData.append('profilePicture', selectedImage);

      const response = await fetch(`http://localhost:5000/teachers/profile/${teacherID}/upload-picture`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Profile picture uploaded successfully:', result);
      } else {
        console.error('Failed to upload profile picture');
      }
    } catch (error) {
      console.error('Error uploading profile picture:', error);
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleYearLevelChange = (e) => {
    setYearLevel(e.target.value);
    setCourse(''); // Reset course selection when department changes
  };

  const handleBack = () => {
    navigate('/admin');
  };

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
      position: 'relative',
      padding: '20px 0',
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
      width: '90%',
      maxWidth: '900px',
      zIndex: 1,
      margin: '20px 0',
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
    form: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px',
      marginBottom: '20px',
      alignItems: 'start',
    },
    leftColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    },
    rightColumn: {
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    },
    input: {
      padding: '15px',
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
    select: {
      padding: '15px',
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
      cursor: 'pointer',
    },
    button: {
      gridColumn: '1 / -1',
      padding: '15px 30px',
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
      disabled: {
        opacity: 0.6,
        cursor: 'not-allowed',
      },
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
      fontSize: 'var(--font-size-base)',
      fontWeight: 'var(--font-weight-bold)',
      transition: 'background 0.2s',
      zIndex: 2,
    },
    errorMessage: {
      gridColumn: '1 / -1',
      color: '#f44336',
      marginTop: '10px',
      fontSize: 'var(--font-size-sm)',
      textAlign: 'center',
      padding: '10px',
      backgroundColor: 'rgba(244, 67, 54, 0.1)',
      borderRadius: '5px',
      border: '1px solid rgba(244, 67, 54, 0.3)',
    },
    profileSection: {
      gridColumn: '1 / -1',
      backgroundColor: 'rgba(255, 255, 255, 0.9)',
      borderRadius: '15px',
      padding: '20px',
      marginTop: '20px',
      border: '1px solid rgba(255,255,255,0.3)',
    },
    profileTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#333',
      marginBottom: '15px',
      textAlign: 'center',
    },
    profileContent: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      justifyContent: 'center',
    },
    profilePicture: {
      width: '100px',
      height: '100px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #4a90e2',
      backgroundColor: '#f0f0f0',
    },
    defaultProfilePicture: {
      width: '100px',
      height: '100px',
      borderRadius: '50%',
      backgroundColor: '#f0f0f0',
      border: '3px solid #4a90e2',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '30px',
      color: '#ccc',
    },
    fileInput: {
      display: 'none',
    },
    uploadButton: {
      padding: '10px 20px',
      backgroundColor: '#4a90e2',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
    },
    profileInfo: {
      fontSize: '14px',
      color: '#666',
      textAlign: 'center',
      marginTop: '10px',
    },
  };

  return (
    <div style={styles.root}>
      <style>
        {`
          .form-input:focus, .form-select:focus {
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
          .clickable-title:hover {
            color: #2193b0;
            transform: translateY(-1px);
          }
          .upload-button:hover {
            background-color: #357abd;
            transform: translateY(-1px);
          }
        `}
      </style>

      {/* Back Button */}
      <button 
        style={styles.backButton} 
        className="back-button"
        onClick={handleBack}
        title="Back to Admin Dashboard"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </button>

      {/* Overlay and Glass Card */}
      <div style={styles.overlay}></div>
      <div style={styles.glassCard}>
        <h1 
          style={styles.title}
          className="clickable-title"
          onClick={handleBack}
        >
          Create Teacher Account
        </h1>
        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Left Column */}
          <div style={styles.leftColumn}>
            <input
              type="text"
              placeholder="First Name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="form-input"
              style={styles.input}
              required
            />
            <input
              type="text"
              placeholder="Middle Name/Initial"
              value={middleName}
              onChange={(e) => setMiddleName(e.target.value)}
              className="form-input"
              style={styles.input}
            />
            <input
              type="text"
              placeholder="Last Name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="form-input"
              style={styles.input}
              required
            />
            <input
              type="text"
              placeholder="Address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="form-input"
              style={styles.input}
              required
            />
            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="form-input"
              style={styles.input}
              required
            />
          </div>

          {/* Right Column */}
          <div style={styles.rightColumn}>
            <input
              type="text"
              placeholder="Teacher ID"
              value={teacherID}
              onChange={(e) => setTeacherID(e.target.value)}
              className="form-input"
              style={styles.input}
              required
            />
            <input
              type="text"
              placeholder="Contact Number"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              className="form-input"
              style={styles.input}
              required
            />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input"
              style={styles.input}
              required
            />
            <select
              value={yearLevel}
              onChange={handleYearLevelChange}
              className="form-select"
              style={styles.select}
              required
            >
              <option value="">Department (College/Highschool)</option>
              <option value="College">College</option>
              <option value="Highschool">Highschool</option>
            </select>
            <select
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              className="form-select"
              style={styles.select}
              required
            >
              <option value="">Course/Strand</option>
              {yearLevel === 'Highschool' ? (
                <>
                  <option value="STEM">STEM</option>
                  <option value="TVL">TVL</option>
                  <option value="HUMSS">HUMSS</option>
                  <option value="ABM">ABM</option>
                </>
              ) : yearLevel === 'College' ? (
                <>
                  <option value="BSIT">BSIT</option>
                  <option value="ENTREP">ENTREP</option>
                  <option value="EDUC">EDUC</option>
                  <option value="BSHM">BSHM</option>
                </>
              ) : (
                <>
                  <option value="BSIT">BSIT</option>
                  <option value="ENTREP">ENTREP</option>
                  <option value="EDUC">EDUC</option>
                  <option value="BSHM">BSHM</option>
                </>
              )}
            </select>
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input"
              style={styles.input}
              required
            />
          </div>

          {/* Profile Picture Section */}
          <div style={styles.profileSection}>
            <h3 style={styles.profileTitle}>Profile Picture (Optional)</h3>
            <div style={styles.profileContent}>
              {imagePreview ? (
                <img 
                  src={imagePreview} 
                  alt="Profile Preview" 
                  style={styles.profilePicture}
                />
              ) : (
                <div style={styles.defaultProfilePicture}>
                  👤
                </div>
              )}
              <div>
                <input
                  type="file"
                  id="imageInput"
                  accept="image/*"
                  style={styles.fileInput}
                  onChange={handleImageChange}
                />
                <label 
                  htmlFor="imageInput" 
                  style={styles.uploadButton}
                  className="upload-button"
                >
                  Choose Profile Picture
                </label>
              </div>
            </div>

          </div>

          <button 
            type="submit" 
            className="submit-button"
            style={{
              ...styles.button,
              gridColumn: '1 / -1', // Span both columns
              ...(isSubmitting ? styles.button.disabled : {})
            }}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating Account...' : 'Create Teacher Account'}
          </button>
          
          {error && (
            <div style={styles.errorMessage}>
              {error}
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default CreateTeacherAccount;
