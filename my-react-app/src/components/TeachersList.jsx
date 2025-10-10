import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function TeachersList() {
  const navigate = useNavigate();
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTeachers();
    
    // Set up periodic refresh to catch profile picture updates
    const interval = setInterval(() => {
      fetchTeachers();
    }, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const fetchTeachers = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      }
      
      console.log('Fetching teachers from backend...');
      const response = await fetch('http://localhost:5000/teachers');
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched teachers data:', data);
        console.log('Profile pictures in data:', data.map(t => ({ teacherID: t.teacherID, profilePicture: t.profilePicture })));
        setTeachers(data);
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch teachers. Status:', response.status);
        console.error('Error response:', errorText);
        if (!isRefresh) {
          alert('Failed to fetch teachers. Please check console for details.');
        }
      }
    } catch (error) {
      console.error('Error fetching teachers:', error);
      if (!isRefresh) {
        alert('Error fetching teachers. Please check console for details.');
      }
    } finally {
      setLoading(false);
      if (isRefresh) {
        setRefreshing(false);
      }
    }
  };

  const handleTeacherClick = (teacher) => {
    setSelectedTeacher(teacher);
    setEditForm({
      teacherID: teacher.teacherID || '',
      firstName: teacher.firstName || '',
      middleName: teacher.middleName || '',
      lastName: teacher.lastName || '',
      course: teacher.department || '', // FIX: Read from 'department'
      yearLevel: teacher.position || '',   // FIX: Read from 'position'
      contactNumber: teacher.contactNumber || '',
      email: teacher.email || '',
      address: teacher.address || '',
      username: teacher.username || '',
      password: '' // Empty for password reset
    });
    setShowEditModal(true);
  };



  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    try {
      // Create a copy of the form data to send
      const updateData = { 
        ...editForm
      };
      
      // CRITICAL: Remove department and position fields to preserve student-teacher relationships
      // These fields should NEVER be updated as they determine which students belong to this teacher
      delete updateData.course;        // This is just a display field (maps to department)
      delete updateData.yearLevel;     // This is just a display field (maps to position)
      delete updateData.department;    // Don't send department updates
      delete updateData.position;      // Don't send position updates

      // Only include password if it's not empty (user wants to reset it)
      if (!updateData.password) {
        delete updateData.password;
      }

      console.log('🔒 TEACHER UPDATE: Sending safe update data:', updateData);
      console.log('🔒 PROTECTED: department and position fields excluded to preserve student assignments');
      
      const response = await fetch(`http://localhost:5000/teachers/${selectedTeacher._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        alert('Teacher updated successfully!');
        setShowEditModal(false);
        setSelectedTeacher(null);
        setEditForm({});
        fetchTeachers(); // Refresh the list
      } else {
        const errorText = await response.text();
        alert(`Failed to update teacher: ${errorText}`);
      }
    } catch (error) {
      console.error('Error updating teacher:', error);
      alert('Error updating teacher. Please try again.');
    }
  };

  const resetPasswordToDefault = () => {
    if (window.confirm('Reset password to default "password123"? This will allow the teacher to login and change their password.')) {
      setEditForm({
        ...editForm,
        password: 'password123'
      });
    }
  };

  const handleProfilePictureChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      try {
        const formData = new FormData();
        formData.append('profilePicture', file);

        const response = await fetch(`http://localhost:5000/teachers/profile/${selectedTeacher.teacherID}/upload-picture`, {
          method: 'POST',
          body: formData,
        });

        if (response.ok) {
          const result = await response.json();
          console.log('Profile picture uploaded successfully:', result);
          
          // Update the teacher's profile picture in the list
          setTeachers(prevTeachers => 
            prevTeachers.map(teacher => 
              teacher._id === selectedTeacher._id 
                ? { ...teacher, profilePicture: result.profilePicture }
                : teacher
            )
          );
          
          // Update the selected teacher
          setSelectedTeacher(prev => ({ ...prev, profilePicture: result.profilePicture }));
          
          alert('Profile picture uploaded successfully!');
        } else {
          alert('Failed to upload profile picture. Please try again.');
        }
      } catch (error) {
        console.error('Error uploading profile picture:', error);
        alert('Error uploading profile picture. Please try again.');
      }
    }
  };

  const handleRemoveProfilePicture = async () => {
    if (window.confirm('Are you sure you want to remove the profile picture?')) {
      try {
        const response = await fetch(`http://localhost:5000/teachers/profile/${selectedTeacher.teacherID}/remove-picture`, {
          method: 'DELETE',
        });

        if (response.ok) {
          // Update the teacher's profile picture in the list
          setTeachers(prevTeachers => 
            prevTeachers.map(teacher => 
              teacher._id === selectedTeacher._id 
                ? { ...teacher, profilePicture: null }
                : teacher
            )
          );
          
          // Update the selected teacher
          setSelectedTeacher(prev => ({ ...prev, profilePicture: null }));
          
          alert('Profile picture removed successfully!');
        } else {
          alert('Failed to remove profile picture. Please try again.');
        }
      } catch (error) {
        console.error('Error removing profile picture:', error);
        alert('Error removing profile picture. Please try again.');
      }
    }
  };

  const handleDeleteTeacher = async (teacherId) => {
    if (window.confirm('Are you sure you want to delete this teacher? This action cannot be undone.')) {
      try {
        const response = await fetch(`http://localhost:5000/teachers/${teacherId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          alert('Teacher deleted successfully!');
          fetchTeachers(); // Refresh the list
        } else {
          alert('Failed to delete teacher.');
        }
      } catch (error) {
        console.error('Error deleting teacher:', error);
        alert('Error deleting teacher.');
      }
    }
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedTeacher(null);
    setEditForm({});
  };

  const filteredTeachers = teachers.filter(teacher => {
    const fullName = `${teacher.firstName} ${teacher.middleName} ${teacher.lastName}`.toLowerCase();
    const department = teacher.department?.toLowerCase() || ''; // FIX: Filter by department
    const teacherID = teacher.teacherID?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();
    
    return fullName.includes(searchLower) || 
           department.includes(searchLower) || 
           teacherID.includes(searchLower);
  });

  const styles = {
    root: {
      backgroundColor: '#f5f7fa',
      minHeight: '100vh',
      padding: '0',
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
    headerStats: {
      display: 'flex',
      gap: '20px',
      fontSize: '14px',
    },
    statItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
      padding: '5px 10px',
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: '15px',
    },
    headerActions: {
      display: 'flex',
      gap: '10px',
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
    headerAddButton: {
      backgroundColor: 'rgba(76,175,80,0.8)',
      border: 'none',
      color: 'white',
      cursor: 'pointer',
      padding: '8px 16px',
      borderRadius: '6px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'background-color 0.2s',
      fontSize: '14px',
      fontWeight: '500',
    },
    container: {
      padding: '30px 40px',
      maxWidth: '1400px',
      margin: '0 auto',
    },
    searchContainer: {
      marginBottom: '20px',
    },
    searchInput: {
      width: '100%',
      maxWidth: '400px',
      padding: '12px 16px',
      fontSize: '14px',
      border: '2px solid #e0e0e0',
      borderRadius: '8px',
      outline: 'none',
      transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
      backgroundColor: '#ffffff',
      color: '#333333',
    },
    tableContainer: {
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      overflow: 'hidden',
      border: '1px solid #e0e0e0',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    tableHeader: {
      backgroundColor: '#f8f9fa',
      borderBottom: '2px solid #e9ecef',
    },
    th: {
      padding: '16px 12px',
      textAlign: 'left',
      fontWeight: '600',
      fontSize: '14px',
      color: '#495057',
      borderBottom: '1px solid #dee2e6',
      whiteSpace: 'nowrap',
    },
    tableRow: {
      borderBottom: '1px solid #f1f3f4',
      transition: 'background-color 0.2s',
      cursor: 'pointer',
    },
    td: {
      padding: '16px 12px',
      fontSize: '14px',
      color: '#333',
      borderBottom: '1px solid #f1f3f4',
      verticalAlign: 'middle',
    },
    profileCell: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    profilePicture: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '2px solid #e9ecef',
    },
    defaultProfilePicture: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      backgroundColor: '#e9ecef',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '18px',
      color: '#6c757d',
      border: '2px solid #e9ecef',
    },
    teacherInfo: {
      display: 'flex',
      flexDirection: 'column',
    },
    teacherName: {
      fontWeight: '600',
      color: '#333',
      fontSize: '14px',
      marginBottom: '2px',
    },
    teacherDetails: {
      fontSize: '12px',
      color: '#6c757d',
    },
    actionsCell: {
      display: 'flex',
      gap: '8px',
      alignItems: 'center',
    },
    editButton: {
      padding: '6px 12px',
      backgroundColor: '#4caf50',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '12px',
      transition: 'background-color 0.3s',
    },
    deleteButton: {
      padding: '6px 12px',
      backgroundColor: '#f44336',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '12px',
      transition: 'background-color 0.3s',
    },
    noTeachers: {
      textAlign: 'center',
      padding: '40px',
      color: '#666',
      fontSize: '18px',
    },
    refreshButton: {
      padding: '10px 20px',
      backgroundColor: '#4a90e2',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
    },
    teacherCount: {
      fontSize: '18px',
      color: '#333',
      fontWeight: '600',
    },
    buttonContainer: {
      display: 'flex',
      justifyContent: 'flex-start',
      gap: '15px',
      marginBottom: '30px',
    },
    // Card styles
    cardsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
      gap: '20px',
      marginTop: '20px',
    },
    teacherCard: {
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '20px',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      border: '1px solid #e0e0e0',
    },
    teacherCardHover: {
      transform: 'translateY(-5px)',
      boxShadow: '0 8px 16px rgba(0, 0, 0, 0.15)',
    },
    cardHeader: {
      position: 'relative',
      display: 'flex',
      justifyContent: 'center',
      marginBottom: '15px',
    },
    cardProfilePicture: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #1976d2',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    },
    cardDefaultProfilePicture: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      backgroundColor: '#e0e0e0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '32px',
      color: '#555',
      border: '3px solid #1976d2',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
    },
    cardDeleteButton: {
      position: 'absolute',
      top: '-5px',
      right: '-5px',
      width: '30px',
      height: '30px',
      backgroundColor: '#f44336',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      cursor: 'pointer',
      fontSize: '18px',
      fontWeight: 'bold',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 2px 4px rgba(0, 0, 0, 0.2)',
      transition: 'all 0.3s ease',
    },
    cardDeleteButtonHover: {
      backgroundColor: '#d32f2f',
      transform: 'scale(1.1)',
    },
    cardContent: {
      textAlign: 'center',
    },
    cardName: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#333',
      margin: '0 0 10px 0',
      lineHeight: '1.3',
    },
    cardDepartment: {
      fontSize: '14px',
      color: '#1976d2',
      margin: '0 0 10px 0',
      fontWeight: '600',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    cardDetails: {
      display: 'flex',
      justifyContent: 'space-between',
      marginTop: '10px',
      paddingTop: '10px',
      borderTop: '1px solid #f0f0f0',
    },
    cardDetailItem: {
      fontSize: '12px',
      color: '#666',
      margin: '0',
      fontWeight: '500',
    },
    // Modal styles
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    },
    modal: {
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '30px',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      borderBottom: '2px solid #eee',
      paddingBottom: '15px',
    },
    modalTitle: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#333',
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#666',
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
      borderRadius: '6px',
      border: '1px solid #ddd',
      fontSize: '14px',
      backgroundColor: '#ffffff',
      color: '#333333',
      transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
    },
    passwordSection: {
      gridColumn: '1 / -1',
      backgroundColor: '#f8f9fa',
      padding: '20px',
      borderRadius: '8px',
      border: '2px solid #e9ecef',
    },
    resetPasswordButton: {
      padding: '8px 16px',
      backgroundColor: '#ff9800',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
      marginBottom: '15px',
    },
    modalActions: {
      gridColumn: '1 / -1',
      display: 'flex',
      gap: '15px',
      justifyContent: 'flex-end',
      marginTop: '20px',
      paddingTop: '20px',
      borderTop: '1px solid #eee',
    },
    saveButton: {
      padding: '10px 20px',
      backgroundColor: '#4caf50',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
    },
    cancelButton: {
      padding: '10px 20px',
      backgroundColor: '#666',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
    },
    profilePicture: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '1px solid #ddd',
    },
    defaultProfilePicture: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      backgroundColor: '#e0e0e0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px',
      color: '#555',
    },
    modalProfilePicture: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '1px solid #ddd',
    },
    modalDefaultProfilePicture: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      backgroundColor: '#e0e0e0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px',
      color: '#555',
    },
    infoNote: {
      backgroundColor: '#f0f9eb',
      border: '1px solid #e1f3d8',
      borderRadius: '8px',
      padding: '15px',
      marginTop: '20px',
      marginBottom: '30px',
      color: '#67c23a',
      fontSize: '14px',
      lineHeight: '1.6',
    },
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={styles.noTeachers}>Loading teachers...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      {/* Professional Header matching ApprovalPage */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <button 
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              padding: '8px',
              borderRadius: '6px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              transition: 'background-color 0.2s'
            }}
            onClick={() => navigate('/admin')}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div>
            <h1 style={styles.headerTitle}>Teacher Management</h1>
            <p style={styles.headerSubtitle}>Manage and monitor teacher accounts</p>
          </div>
        </div>
        
        <div style={styles.headerRight}>
          <div style={styles.headerStats}>
            <div style={styles.statItem}>
              <span>👨‍🏫</span>
              <span>{teachers.length} Total</span>
            </div>
            <div style={styles.statItem}>
              <span>🔍</span>
              <span>{filteredTeachers.length} Showing</span>
            </div>
          </div>
          
          <div style={styles.headerActions}>
            <button 
              style={styles.headerRefreshButton}
              onClick={() => fetchTeachers(true)}
              title="Refresh Data"
              disabled={refreshing}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 4V10H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M23 20V14H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14L18.36 18.36A9 9 0 0 1 3.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              style={styles.headerAddButton}
              onClick={() => navigate('/create-teacher-account')}
              title="Add New Teacher"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Add Teacher
            </button>
          </div>
        </div>
      </div>
      
      <div style={styles.container}>
        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search teachers by name, course, or ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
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
        
        {filteredTeachers.length === 0 ? (
          <div style={styles.noTeachers}>
            {teachers.length === 0 
              ? 'No teachers found. Click "Add Teacher" to create the first teacher account.'
              : `No teachers found matching "${searchTerm}". Try a different search term.`
            }
          </div>
        ) : (
          <div style={styles.cardsGrid}>
            {filteredTeachers.map((teacher) => (
              <div 
                key={teacher._id}
                style={styles.teacherCard}
                onClick={() => handleTeacherClick(teacher)}
                title="Click to edit teacher information"
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-5px)';
                  e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(0, 0, 0, 0.1)';
                }}
              >
                <div style={styles.cardHeader}>
                  {teacher.profilePicture ? (
                    <img 
                      src={teacher.profilePicture} 
                      alt="Profile" 
                      style={styles.cardProfilePicture}
                    />
                  ) : (
                    <div style={styles.cardDefaultProfilePicture}>
                      👤
                    </div>
                  )}
                </div>
                <div style={styles.cardContent}>
                  <h3 style={styles.cardName}>
                    {teacher.firstName} {teacher.middleName} {teacher.lastName}
                  </h3>
                  <p style={styles.cardDepartment}>{teacher.department}</p>
                  <div style={styles.cardDetails}>
                    <p style={styles.cardDetailItem}>ID: {teacher.teacherID}</p>
                    <p style={styles.cardDetailItem}>Type: {teacher.position}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Teacher Modal */}
      {showEditModal && selectedTeacher && (
        <div style={styles.modalOverlay} onClick={closeEditModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {selectedTeacher.profilePicture ? (
                  <img 
                    src={selectedTeacher.profilePicture} 
                    alt="Profile" 
                    style={styles.modalProfilePicture}
                  />
                ) : (
                  <div style={styles.modalDefaultProfilePicture}>
                    👤
                  </div>
                )}
                <h2 style={styles.modalTitle}>Edit Teacher: {selectedTeacher.firstName} {selectedTeacher.lastName}</h2>
              </div>
              <button style={styles.closeButton} onClick={closeEditModal}>×</button>
            </div>
            
            <form onSubmit={handleEditSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Teacher ID</label>
                <input
                  type="text"
                  style={styles.input}
                  value={editForm.teacherID}
                  onChange={(e) => setEditForm({...editForm, teacherID: e.target.value})}
                  placeholder="Enter teacher ID"
                  required
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>First Name</label>
                <input
                  type="text"
                  style={styles.input}
                  value={editForm.firstName}
                  onChange={(e) => setEditForm({...editForm, firstName: e.target.value})}
                  placeholder="Enter first name"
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
                  placeholder="Enter middle name (optional)"
                />
              </div>
              
              <div style={styles.formGroup}>
                <label style={styles.label}>Last Name</label>
                <input
                  type="text"
                  style={styles.input}
                  value={editForm.lastName}
                  onChange={(e) => setEditForm({...editForm, lastName: e.target.value})}
                  placeholder="Enter last name"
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
                <label style={styles.label}>Contact Number</label>
                <input
                  type="text"
                  style={styles.input}
                  value={editForm.contactNumber}
                  onChange={(e) => setEditForm({...editForm, contactNumber: e.target.value})}
                  placeholder="Enter contact number"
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
                  placeholder="Enter email address"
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
                  placeholder="Enter address"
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
                  placeholder="Enter username"
                  required
                />
              </div>

              {/* Password Reset Section */}
              <div style={styles.passwordSection}>
                <h3 style={{ marginBottom: '15px', color: '#333' }}>Password Management</h3>
                <button 
                  type="button" 
                  style={styles.resetPasswordButton}
                  onClick={resetPasswordToDefault}
                >
                  🔑 Reset to Default Password
                </button>
                <div style={styles.formGroup}>
                  <label style={styles.label}>New Password (leave empty to keep current)</label>
                  <input
                    type="text"
                    style={styles.input}
                    value={editForm.password}
                    onChange={(e) => setEditForm({...editForm, password: e.target.value})}
                    placeholder="Enter new password or leave empty"
                  />
                  <small style={{ color: '#999' }}>
                    Default password: "password123" - Teacher should change this after first login
                  </small>
                </div>
              </div>

              {/* Profile Picture Upload Section */}
              <div style={styles.passwordSection}>
                <h3 style={{ marginBottom: '15px', color: '#333' }}>Profile Picture</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginBottom: '15px' }}>
                  {selectedTeacher.profilePicture ? (
                    <img 
                      src={selectedTeacher.profilePicture} 
                      alt="Current Profile" 
                      style={{
                        width: '80px',
                        height: '80px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '3px solid #1976d2',
                        boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '80px',
                      height: '80px',
                      borderRadius: '50%',
                      backgroundColor: '#e0e0e0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '32px',
                      color: '#555',
                      border: '3px solid #1976d2',
                      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)'
                    }}>
                      👤
                    </div>
                  )}
                  <div>
                    <input
                      type="file"
                      id="profilePictureInput"
                      accept="image/*"
                      style={{ display: 'none' }}
                      onChange={handleProfilePictureChange}
                    />
                    <label 
                      htmlFor="profilePictureInput" 
                      style={{
                        padding: '10px 20px',
                        backgroundColor: '#1976d2',
                        color: 'white',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontSize: '14px',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                        display: 'inline-block'
                      }}
                      onMouseEnter={(e) => e.target.style.backgroundColor = '#1565c0'}
                      onMouseLeave={(e) => e.target.style.backgroundColor = '#1976d2'}
                    >
                      📷 Upload New Picture
                    </label>
                    {selectedTeacher.profilePicture && (
                      <button
                        type="button"
                        style={{
                          padding: '8px 16px',
                          backgroundColor: '#f44336',
                          color: 'white',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontSize: '12px',
                          marginLeft: '10px',
                          transition: 'all 0.3s ease'
                        }}
                        onClick={handleRemoveProfilePicture}
                        onMouseEnter={(e) => e.target.style.backgroundColor = '#d32f2f'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = '#f44336'}
                      >
                        🗑️ Remove
                      </button>
                    )}
                  </div>
                </div>
                <p style={{ color: '#666', margin: 0, lineHeight: '1.5', fontSize: '13px' }}>
                  Upload a profile picture that will be displayed in the teachers list, dashboard, and other areas of the system. 
                  Recommended size: 200x200 pixels or larger. Supported formats: JPG, PNG, GIF.
                </p>
              </div>

              <div style={styles.modalActions}>
                <button 
                  type="button" 
                  style={{
                    ...styles.deleteButton,
                    padding: '10px 20px',
                    fontSize: '14px',
                    marginRight: 'auto'
                  }}
                  onClick={() => {
                    if (window.confirm('Are you sure you want to delete this teacher? This action cannot be undone.')) {
                      handleDeleteTeacher(selectedTeacher._id);
                      closeEditModal();
                    }
                  }}
                >
                  🗑️ Delete Teacher
                </button>
                <button type="button" style={styles.cancelButton} onClick={closeEditModal}>
                  Cancel
                </button>
                <button type="submit" style={styles.saveButton}>
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default TeachersList;
