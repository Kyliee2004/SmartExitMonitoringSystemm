import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Profile() {
  const navigate = useNavigate();
  const [studentData, setStudentData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchStudentProfile();
  }, []);

  const fetchStudentProfile = async () => {
    try {
      const userData = localStorage.getItem('userData');
      console.log('userData from localStorage:', userData);
      
      if (!userData) {
        alert('Please login first');
        navigate('/student-login');
        return;
      }

      const student = JSON.parse(userData);
      const studentID = student.studentID;
      console.log('Student ID from userData:', studentID);
      
      if (!studentID) {
        alert('Student ID not found. Please login again.');
        navigate('/student-login');
        return;
      }

      console.log('Fetching profile for studentID:', studentID);
      const response = await fetch(`http://localhost:5000/students/profile/${studentID}`);
      console.log('Profile fetch response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Profile data received:', data);
        setStudentData(data);
        setEditForm({
          firstName: data.firstName || '',
          middleName: data.middleName || '',
          lastName: data.lastName || '',
          course: data.course || '',
          yearLevel: data.yearLevel || '',
          specificYear: data.specificYear || '',
          contactNumber: data.contactNumber || '',
          email: data.email || '',
          address: data.address || '',
          username: data.username || '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        
        // Set image preview if profile picture exists
        if (data.profilePicture) {
          setImagePreview(data.profilePicture);
        }
      } else {
        const errorText = await response.text();
        console.error('Profile fetch failed. Status:', response.status, 'Error:', errorText);
        alert(`Failed to fetch profile data. Status: ${response.status}. Please check console for details.`);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      alert(`Error fetching profile data: ${error.message}. Please check console for details.`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setMessage('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setEditForm({
      firstName: studentData.firstName || '',
      middleName: studentData.middleName || '',
      lastName: studentData.lastName || '',
      course: studentData.course || '',
      yearLevel: studentData.yearLevel || '',
      specificYear: studentData.specificYear || '',
      contactNumber: studentData.contactNumber || '',
      email: studentData.email || '',
      address: studentData.address || '',
      username: studentData.username || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setMessage('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate password change if attempting to change password
    if (editForm.newPassword || editForm.confirmPassword) {
      if (!editForm.currentPassword) {
        setMessage('Current password is required to change password');
        return;
      }
      if (editForm.newPassword !== editForm.confirmPassword) {
        setMessage('New passwords do not match');
        return;
      }
      if (editForm.newPassword.length < 6) {
        setMessage('New password must be at least 6 characters long');
        return;
      }
    }

    try {
      const userData = localStorage.getItem('userData');
      const student = JSON.parse(userData);
      const studentID = student.studentID;
      
      const updateData = { ...editForm };
      
      // Remove password fields if not changing password
      if (!editForm.newPassword) {
        delete updateData.currentPassword;
        delete updateData.newPassword;
        delete updateData.confirmPassword;
      }

      const response = await fetch(`http://localhost:5000/students/profile/${studentID}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        const updatedData = await response.json();
        setStudentData(updatedData);
        setIsEditing(false);
        setMessage('Profile updated successfully!');
        
        // Clear password fields
        setEditForm(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));
        
        // Update localStorage if username changed
        if (updatedData.username !== student.username) {
          const newUserData = { ...student, ...updatedData };
          localStorage.setItem('userData', JSON.stringify(newUserData));
        }
      } else {
        const errorData = await response.json();
        setMessage(errorData.message || 'Failed to update profile');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      setMessage('Error updating profile. Please try again.');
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

  const handleImageUpload = async () => {
    if (!selectedImage) {
      alert('Please select an image first');
      return;
    }

    try {
      const userData = localStorage.getItem('userData');
      const student = JSON.parse(userData);
      const studentID = student.studentID;

      const formData = new FormData();
      formData.append('profilePicture', selectedImage);

      const response = await fetch(`http://localhost:5000/students/profile/${studentID}/upload-picture`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const result = await response.json();
        console.log('Image upload successful, result:', result);
        console.log('New profile picture URL:', result.profilePicture);
        setImagePreview(result.profilePicture);
        setSelectedImage(null);
        alert('Profile picture updated successfully! The new picture will be visible on all pages. You may need to refresh other pages to see the changes.');
        
        // Update studentData with new profile picture
        setStudentData(prev => ({
          ...prev,
          profilePicture: result.profilePicture
        }));

        // Update localStorage so other pages can see the new image
        const updatedUserData = {
          ...student,
          profilePicture: result.profilePicture
        };
        console.log('Updating localStorage with:', updatedUserData);
        localStorage.setItem('userData', JSON.stringify(updatedUserData));

        // Refresh profile data to ensure everything is in sync
        await fetchStudentProfile();
      } else {
        const errorData = await response.json();
        alert(errorData.message || 'Failed to upload profile picture');
      }
    } catch (error) {
      console.error('Error uploading image:', error);
      alert('Error uploading profile picture. Please try again.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/student-login');
  };

  const styles = {
    root: {
      backgroundColor: '#f5f7fa',
      minHeight: '100vh',
      fontFamily: "'Inter', 'Segoe UI', 'Roboto', 'Helvetica Neue', Arial, sans-serif",
    },
    header: {
      backgroundColor: '#2c3e50',
      color: 'white',
      padding: '20px 40px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
    },
    headerTitle: {
      fontSize: '24px',
      fontWeight: 'bold',
      margin: 0,
    },
    headerSubtitle: {
      fontSize: '14px',
      opacity: 0.8,
      margin: '5px 0 0 0',
    },
    headerRight: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
    },
    headerRefreshButton: {
      backgroundColor: 'rgba(255,255,255,0.1)',
      border: 'none',
      color: 'white',
      cursor: 'pointer',
      padding: '8px',
      borderRadius: '6px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background-color 0.2s',
    },
    logoutButton: {
      padding: '10px 15px',
      background: '#f44336',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: 'bold',
      transition: 'background 0.2s',
    },
    container: {
      padding: '30px 40px',
      maxWidth: '1400px',
      margin: '0 auto',
    },
    profileSection: {
      backgroundColor: 'white',
      padding: '25px',
      borderRadius: '12px',
      marginBottom: '25px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0',
    },
    sectionTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#333',
      marginBottom: '20px',
      borderBottom: '2px solid #4a90e2',
      paddingBottom: '10px',
    },
    mainContent: {
      display: 'grid',
      gridTemplateColumns: '1fr 350px',
      gap: '30px',
      alignItems: 'start',
    },
    form: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '20px',
    },
    formGroup: {
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
    formGroupFull: {
      gridColumn: '1 / -1',
    },
    label: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#333',
    },
    input: {
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid #ddd',
      fontSize: '14px',
      backgroundColor: '#ffffff',
      color: '#333333',
      transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
    },
    readOnlyInput: {
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid #ddd',
      fontSize: '14px',
      backgroundColor: '#f8f9fa',
      color: '#666',
    },
    buttonGroup: {
      gridColumn: '1 / -1',
      display: 'flex',
      gap: '15px',
      justifyContent: 'center',
      marginTop: '20px',
    },
    editButton: {
      padding: '12px 24px',
      backgroundColor: '#4a90e2',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
    },
    saveButton: {
      padding: '12px 24px',
      backgroundColor: '#4caf50',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
    },
    cancelButton: {
      padding: '12px 24px',
      backgroundColor: '#666',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
      transition: 'all 0.3s ease',
    },
    message: {
      gridColumn: '1 / -1',
      padding: '15px',
      borderRadius: '8px',
      textAlign: 'center',
      fontWeight: '600',
      marginTop: '15px',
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
    infoRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '15px 0',
      borderBottom: '1px solid #f0f0f0',
    },
    infoLabel: {
      fontWeight: '600',
      color: '#333',
      minWidth: '150px',
    },
    infoValue: {
      color: '#333',
      flex: 1,
      textAlign: 'right',
    },
    profilePictureSection: {
      backgroundColor: 'white',
      padding: '25px',
      borderRadius: '12px',
      textAlign: 'center',
      position: 'sticky',
      top: '20px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0',
    },
    profilePicture: {
      width: '200px',
      height: '200px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '4px solid #4a90e2',
      marginBottom: '20px',
      backgroundColor: '#f0f0f0',
      display: 'block',
      margin: '0 auto 20px auto',
    },
    defaultProfilePicture: {
      width: '200px',
      height: '200px',
      borderRadius: '50%',
      backgroundColor: '#f0f0f0',
      border: '4px solid #4a90e2',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '60px',
      color: '#ccc',
      margin: '0 auto 20px auto',
    },
    imageUploadSection: {
      marginTop: '20px',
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
      marginBottom: '10px',
      width: '100%',
      transition: 'all 0.3s ease',
    },
    saveImageButton: {
      padding: '10px 20px',
      backgroundColor: '#4caf50',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      width: '100%',
      transition: 'all 0.3s ease',
    },
    infoNote: {
      marginTop: '20px',
      padding: '15px',
      backgroundColor: '#e3f2fd',
      borderRadius: '8px',
      fontSize: '14px',
      color: '#1565c0',
      lineHeight: '1.6',
      textAlign: 'center',
      border: '1px solid #bbdefb',
    },
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={{ textAlign: 'center', color: '#666', fontSize: '18px', padding: '40px' }}>
            Loading profile...
          </div>
        </div>
      </div>
    );
  }

  if (!studentData) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={{ textAlign: 'center', color: '#666', fontSize: '18px', padding: '40px' }}>
            Profile not found
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <button 
            style={{...styles.headerRefreshButton, padding: '8px'}}
            onClick={() => navigate('/student-home')}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div>
            <h1 style={styles.headerTitle}>Student Profile</h1>
            <p style={styles.headerSubtitle}>Manage your personal information and settings</p>
          </div>
        </div>

        <div style={styles.headerRight}>
        </div>
      </div>
      
      <div style={styles.container}>
        {!isEditing ? (
          // View Mode
          <div style={styles.mainContent}>
            <div>
              <div style={styles.profileSection}>
                <h2 style={styles.sectionTitle}>Personal Information</h2>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Student ID:</span>
                  <span style={styles.infoValue}>{studentData.studentID}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Full Name:</span>
                  <span style={styles.infoValue}>
                    {studentData.firstName} {studentData.middleName} {studentData.lastName}
                  </span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Course:</span>
                  <span style={styles.infoValue}>{studentData.course}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Year Level:</span>
                  <span style={styles.infoValue}>{studentData.yearLevel}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Specific Year:</span>
                  <span style={styles.infoValue}>{studentData.specificYear || 'Not specified'}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Contact Number:</span>
                  <span style={styles.infoValue}>{studentData.contactNumber}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Email:</span>
                  <span style={styles.infoValue}>{studentData.email}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Address:</span>
                  <span style={styles.infoValue}>{studentData.address || 'Not specified'}</span>
                </div>
                <div style={styles.infoRow}>
                  <span style={styles.infoLabel}>Username:</span>
                  <span style={styles.infoValue}>{studentData.username}</span>
                </div>
              </div>
              
              <div style={{ textAlign: 'center' }}>
                <button 
                  style={styles.editButton} 
                  onClick={handleEdit}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#357abd';
                    e.target.style.transform = 'translateY(-2px)';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#4a90e2';
                    e.target.style.transform = 'translateY(0)';
                  }}
                >
                  Edit Profile
                </button>
              </div>
            </div>

            {/* Profile Picture Section */}
            <div style={styles.profilePictureSection}>
              <h3 style={styles.sectionTitle}>Profile Picture</h3>
              {imagePreview ? (
                <img 
                  src={imagePreview} 
                  alt="Profile" 
                  style={styles.profilePicture}
                />
              ) : (
                <div style={styles.defaultProfilePicture}>
                  👤
                </div>
              )}
              
              <div style={styles.imageUploadSection}>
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
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#357abd'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#4a90e2'}
                >
                  Choose Image
                </label>
                
                {selectedImage && (
                  <button 
                    style={styles.saveImageButton}
                    onClick={handleImageUpload}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#4caf50'}
                  >
                    Save Picture
                  </button>
                )}
              </div>
              
              <div style={styles.infoNote}>
                <p><strong>📸 Profile Picture Guidelines:</strong></p>
                <p>• Must be a clear, recent photo of the student.</p>
                <p>• Must show the full face (no masks, sunglasses, or heavy filters).</p>
                <p>• Must have a plain or simple background (preferably white or light color).</p>
              </div>
            </div>
          </div>
        ) : (
          // Edit Mode
          <div style={styles.mainContent}>
            <div style={styles.profileSection}>
              <h2 style={styles.sectionTitle}>Edit Profile Information</h2>
              <form onSubmit={handleSubmit} style={styles.form}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Student ID</label>
                  <input
                    type="text"
                    style={styles.readOnlyInput}
                    value={studentData.studentID}
                    readOnly
                  />
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>First Name</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={editForm.firstName}
                    onChange={(e) => setEditForm({...editForm, firstName: e.target.value})}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Middle Name</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={editForm.middleName}
                    onChange={(e) => setEditForm({...editForm, middleName: e.target.value})}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Last Name</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={editForm.lastName}
                    onChange={(e) => setEditForm({...editForm, lastName: e.target.value})}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Course</label>
                  <input
                    type="text"
                    style={{...styles.input, backgroundColor: '#f8f9fa', cursor: 'not-allowed'}}
                    value={editForm.course}
                    placeholder="Course cannot be edited"
                    readOnly
                    disabled
                  />
                  <small style={{color: '#6c757d', fontSize: '12px', marginTop: '5px', display: 'block'}}>
                    Note: Course cannot be changed to preserve student-teacher relationships
                  </small>
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Year Level</label>
                  <input
                    type="text"
                    style={{...styles.input, backgroundColor: '#f8f9fa', cursor: 'not-allowed'}}
                    value={editForm.yearLevel}
                    placeholder="Year Level cannot be edited"
                    readOnly
                    disabled
                  />
                  <small style={{color: '#6c757d', fontSize: '12px', marginTop: '5px', display: 'block'}}>
                    Note: Year Level cannot be changed to preserve student-teacher relationships
                  </small>
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Specific Year</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={editForm.specificYear}
                    onChange={(e) => setEditForm({...editForm, specificYear: e.target.value})}
                    placeholder="e.g., 1st Year, Grade 11"
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Contact Number</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={editForm.contactNumber}
                    onChange={(e) => setEditForm({...editForm, contactNumber: e.target.value})}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Email</label>
                  <input
                    type="email"
                    style={styles.input}
                    value={editForm.email}
                    onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Address</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={editForm.address}
                    onChange={(e) => setEditForm({...editForm, address: e.target.value})}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
                
                <div style={styles.formGroup}>
                  <label style={styles.label}>Username</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={editForm.username}
                    onChange={(e) => setEditForm({...editForm, username: e.target.value})}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
                
                <div style={styles.formGroupFull}>
                  <h3 style={{ marginBottom: '15px', color: '#333' }}>Change Password (Optional)</h3>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Current Password</label>
                      <input
                        type="password"
                        style={styles.input}
                        value={editForm.currentPassword}
                        onChange={(e) => setEditForm({...editForm, currentPassword: e.target.value})}
                        placeholder="Enter current password"
                        onFocus={(e) => {
                          e.target.style.borderColor = '#2c3e50';
                          e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#ddd';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>
                    
                    <div style={styles.formGroup}>
                      <label style={styles.label}>New Password</label>
                      <input
                        type="password"
                        style={styles.input}
                        value={editForm.newPassword}
                        onChange={(e) => setEditForm({...editForm, newPassword: e.target.value})}
                        placeholder="Enter new password"
                        onFocus={(e) => {
                          e.target.style.borderColor = '#2c3e50';
                          e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#ddd';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>
                    
                    <div style={styles.formGroup}>
                      <label style={styles.label}>Confirm New Password</label>
                      <input
                        type="password"
                        style={styles.input}
                        value={editForm.confirmPassword}
                        onChange={(e) => setEditForm({...editForm, confirmPassword: e.target.value})}
                        placeholder="Confirm new password"
                        onFocus={(e) => {
                          e.target.style.borderColor = '#2c3e50';
                          e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                        }}
                        onBlur={(e) => {
                          e.target.style.borderColor = '#ddd';
                          e.target.style.boxShadow = 'none';
                        }}
                      />
                    </div>
                  </div>
                </div>
                
                {message && (
                  <div style={{
                    ...styles.message,
                    ...(message.includes('successfully') ? styles.successMessage : styles.errorMessage)
                  }}>
                    {message}
                  </div>
                )}
                
                <div style={styles.buttonGroup}>
                  <button 
                    type="button" 
                    style={styles.cancelButton} 
                    onClick={handleCancel}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#5a6268';
                      e.target.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#666';
                      e.target.style.transform = 'translateY(0)';
                    }}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    style={styles.saveButton}
                    onMouseEnter={(e) => {
                      e.target.style.backgroundColor = '#45a049';
                      e.target.style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={(e) => {
                      e.target.style.backgroundColor = '#4caf50';
                      e.target.style.transform = 'translateY(0)';
                    }}
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>

            {/* Profile Picture Section in Edit Mode */}
            <div style={styles.profilePictureSection}>
              <h3 style={styles.sectionTitle}>Profile Picture</h3>
              {imagePreview ? (
                <img 
                  src={imagePreview} 
                  alt="Profile" 
                  style={styles.profilePicture}
                />
              ) : (
                <div style={styles.defaultProfilePicture}>
                  👤
                </div>
              )}
              
              <div style={styles.imageUploadSection}>
                <input
                  type="file"
                  id="imageInputEdit"
                  accept="image/*"
                  style={styles.fileInput}
                  onChange={handleImageChange}
                />
                <label 
                  htmlFor="imageInputEdit" 
                  style={styles.uploadButton}
                  onMouseEnter={(e) => e.target.style.backgroundColor = '#357abd'}
                  onMouseLeave={(e) => e.target.style.backgroundColor = '#4a90e2'}
                >
                  Choose Image
                </label>
                
                {selectedImage && (
                  <button 
                    style={styles.saveImageButton}
                    onClick={handleImageUpload}
                    onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = '#4caf50'}
                  >
                    Save Picture
                  </button>
                )}
              </div>
              
              <div style={styles.infoNote}>
                <p><strong>📸 Profile Picture Guidelines:</strong></p>
                <p>• Your profile picture will be visible to administrators</p>
                <p>• Updates are immediate and visible across all pages</p>
                <p>• If changes don't appear immediately, try refreshing the page</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;
