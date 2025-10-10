import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function StudentsList() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [studentRequests, setStudentRequests] = useState([]);

  useEffect(() => {
    fetchStudents();
    
    // Set up periodic refresh to catch profile picture updates
    const interval = setInterval(() => {
      fetchStudents();
    }, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const fetchStudents = async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      }
      
      console.log('Fetching students from backend...');
      const response = await fetch('http://localhost:5000/students');
      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);
      
      if (response.ok) {
        const data = await response.json();
        console.log('Fetched students data:', data);
        console.log('Profile pictures in data:', data.map(s => ({ studentID: s.studentID, profilePicture: s.profilePicture })));
        setStudents(data);
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch students. Status:', response.status);
        console.error('Error response:', errorText);
        if (!isRefresh) {
          alert('Failed to fetch students. Please check console for details.');
        }
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      if (!isRefresh) {
        alert('Error fetching students. Please check console for details.');
      }
    } finally {
      setLoading(false);
      if (isRefresh) {
        setRefreshing(false);
      }
    }
  };

  const handleStudentClick = (student) => {
    setSelectedStudent(student);
    setEditForm({
      studentID: student.studentID || '',
      firstName: student.firstName || '',
      middleName: student.middleName || '',
      lastName: student.lastName || '',
      course: student.course || '',
      yearLevel: student.yearLevel || '',
      specificYear: student.specificYear || '',
      contactNumber: student.contactNumber || '',
      email: student.email || '',
      address: student.address || '',
      username: student.username || '',
      password: '' // Empty for password reset
    });
    setShowEditModal(true);
  };

  const handleStudentDetailsClick = async (student) => {
    setSelectedStudent(student);
    try {
      // Fetch exit requests for this specific student
      const response = await fetch(`http://localhost:5000/exit-requests/student/${student.studentID}`);
      if (response.ok) {
        const requests = await response.json();
        setStudentRequests(requests);
      } else {
        setStudentRequests([]);
      }
    } catch (error) {
      console.error('Error fetching student requests:', error);
      setStudentRequests([]);
    }
    setShowDetailsModal(true);
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    try {
      const updateData = { ...editForm };
      
      // Only include password if it's not empty (user wants to reset it)
      if (!updateData.password) {
        delete updateData.password;
      }
      
      const response = await fetch(`http://localhost:5000/students/${selectedStudent._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      if (response.ok) {
        alert('Student updated successfully!');
        setShowEditModal(false);
        setSelectedStudent(null);
        setEditForm({});
        fetchStudents(); // Refresh the list
      } else {
        const errorText = await response.text();
        alert(`Failed to update student: ${errorText}`);
      }
    } catch (error) {
      console.error('Error updating student:', error);
      alert('Error updating student. Please try again.');
    }
  };

  const resetPasswordToDefault = () => {
    if (window.confirm('Reset password to default "password123"? This will allow the student to login and change their password.')) {
      setEditForm({
        ...editForm,
        password: 'password123'
      });
    }
  };

  const handleDeleteStudent = async (studentId) => {
    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
      try {
        const response = await fetch(`http://localhost:5000/students/${studentId}`, {
          method: 'DELETE',
        });

        if (response.ok) {
          alert('Student deleted successfully!');
          fetchStudents(); // Refresh the list
        } else {
          alert('Failed to delete student.');
        }
      } catch (error) {
        console.error('Error deleting student:', error);
        alert('Error deleting student.');
      }
    }
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedStudent(null);
    setEditForm({});
  };

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedStudent(null);
    setStudentRequests([]);
  };

  const filteredStudents = students.filter(student => {
    const fullName = `${student.firstName} ${student.middleName} ${student.lastName}`.toLowerCase();
    const course = student.course?.toLowerCase() || '';
    const studentID = student.studentID?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();
    
    return fullName.includes(searchLower) || 
           course.includes(searchLower) || 
           studentID.includes(searchLower);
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
    studentInfo: {
      display: 'flex',
      flexDirection: 'column',
    },
    studentName: {
      fontWeight: '600',
      color: '#333',
      fontSize: '14px',
      marginBottom: '2px',
    },
    studentDetails: {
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
    noStudents: {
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
    studentCount: {
      fontSize: '18px',
      color: '#333',
      fontWeight: '600',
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
    // Card styles
    cardsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
      gap: '20px',
      marginTop: '20px',
    },
    studentCard: {
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '20px',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.1)',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      border: '1px solid #e0e0e0',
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
    // Details Modal styles
    detailsModalOverlay: {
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
    detailsModal: {
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '30px',
      maxWidth: '800px',
      width: '90%',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
    },
    detailsModalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      borderBottom: '2px solid #ecf0f1',
      paddingBottom: '15px',
    },
    detailsModalTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#2c3e50',
    },
    detailsCloseButton: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#7f8c8d',
      padding: '5px',
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '15px',
      marginBottom: '25px',
    },
    statCard: {
      backgroundColor: '#f8f9fa',
      padding: '20px',
      borderRadius: '10px',
      textAlign: 'center',
      border: '1px solid #e9ecef',
    },
    statNumber: {
      fontSize: '28px',
      fontWeight: 'bold',
      color: '#2c3e50',
      marginBottom: '5px',
    },
    statLabel: {
      fontSize: '14px',
      color: '#6c757d',
      fontWeight: '500',
    },
    requestsTable: {
      width: '100%',
      borderCollapse: 'collapse',
      marginTop: '20px',
    },
    requestsTableHeader: {
      backgroundColor: '#f8f9fa',
      borderBottom: '2px solid #e9ecef',
    },
    requestsTableHeaderCell: {
      padding: '12px',
      textAlign: 'left',
      fontWeight: '600',
      fontSize: '14px',
      color: '#495057',
      borderBottom: '1px solid #dee2e6',
    },
    requestsTableRow: {
      borderBottom: '1px solid #f1f3f4',
    },
    requestsTableCell: {
      padding: '12px',
      fontSize: '14px',
      color: '#333',
      borderBottom: '1px solid #f1f3f4',
      verticalAlign: 'middle',
    },
    statusBadge: {
      padding: '4px 8px',
      borderRadius: '12px',
      color: 'white',
      fontWeight: 'bold',
      fontSize: '11px',
      textTransform: 'uppercase',
      display: 'inline-block',
    },
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={styles.noStudents}>Loading students...</div>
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
            <h1 style={styles.headerTitle}>Student Management</h1>
            <p style={styles.headerSubtitle}>Manage and monitor student accounts</p>
          </div>
        </div>
        
        <div style={styles.headerRight}>
          <div style={styles.headerStats}>
            <div style={styles.statItem}>
              <span>👥</span>
              <span>{students.length} Total</span>
            </div>
            <div style={styles.statItem}>
              <span>🔍</span>
              <span>{filteredStudents.length} Showing</span>
            </div>
          </div>
          
          <div style={styles.headerActions}>
            <button 
              style={styles.headerRefreshButton}
              onClick={() => fetchStudents(true)}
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
              onClick={() => navigate('/create-student-account')}
              title="Add New Student"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Add Student
            </button>
          </div>
        </div>
      </div>
      
      <div style={styles.container}>
        <div style={styles.searchContainer}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <input
              type="text"
              placeholder="Search students by name, course, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                ...styles.searchInput,
                paddingRight: searchTerm ? '45px' : '16px'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#2c3e50';
                e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e0e0e0';
                e.target.style.boxShadow = 'none';
              }}
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                style={{
                  position: 'absolute',
                  right: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '4px',
                  borderRadius: '4px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.2s'
                }}
                onMouseEnter={(e) => e.target.style.backgroundColor = '#f0f0f0'}
                onMouseLeave={(e) => e.target.style.backgroundColor = 'transparent'}
                title="Clear search"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M18 6L6 18M6 6L18 18" stroke="#7f8c8d" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>
            )}
          </div>
        </div>
        
        {filteredStudents.length === 0 ? (
          <div style={styles.noStudents}>
            {students.length === 0 
              ? 'No students found. Click "Add Student" to create the first student account.'
              : `No students found matching "${searchTerm}". Try a different search term.`
            }
          </div>
        ) : (
          <div style={styles.cardsGrid}>
            {filteredStudents.map((student) => (
              <div 
                key={student._id}
                style={styles.studentCard}
                onClick={() => handleStudentDetailsClick(student)}
                title="Click to view student details and exit request history"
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
                  {student.profilePicture ? (
                    <img 
                      src={student.profilePicture} 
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
                    {student.firstName} {student.middleName} {student.lastName}
                  </h3>
                  <p style={styles.cardDepartment}>{student.course}</p>
                  <div style={styles.cardDetails}>
                    <p style={styles.cardDetailItem}>ID: {student.studentID}</p>
                    <p style={styles.cardDetailItem}>Year: {student.yearLevel}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Student Details Modal */}
      {showDetailsModal && selectedStudent && (
        <div style={styles.detailsModalOverlay} onClick={closeDetailsModal}>
          <div style={styles.detailsModal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.detailsModalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {selectedStudent.profilePicture ? (
                  <img 
                    src={selectedStudent.profilePicture} 
                    alt="Profile" 
                    style={styles.modalProfilePicture}
                  />
                ) : (
                  <div style={styles.modalDefaultProfilePicture}>
                    👤
                  </div>
                )}
                <h2 style={styles.detailsModalTitle}>
                  {selectedStudent.firstName} {selectedStudent.lastName} - Exit Request History
                </h2>
              </div>
              <button style={styles.detailsCloseButton} onClick={closeDetailsModal}>×</button>
            </div>

            {/* Student Info */}
            <div style={{ marginBottom: '25px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '10px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', color: '#333' }}>
                <div>
                  <strong>Student ID:</strong> {selectedStudent.studentID}
                </div>
                <div>
                  <strong>Course:</strong> {selectedStudent.course}
                </div>
                <div>
                  <strong>Year Level:</strong> {selectedStudent.yearLevel}
                </div>
                <div>
                  <strong>Contact:</strong> {selectedStudent.contactNumber}
                </div>
              </div>
            </div>

            {/* Statistics */}
            <div style={styles.statsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{studentRequests.length}</div>
                <div style={styles.statLabel}>Total Requests</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>
                  {studentRequests.filter(req => 
                    req.status === 'fully_approved' || req.status === 'approved' || req.status === 'Approved'
                  ).length}
                </div>
                <div style={styles.statLabel}>Approved</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>
                  {studentRequests.filter(req => 
                    req.status === 'declined' || req.status === 'Declined'
                  ).length}
                </div>
                <div style={styles.statLabel}>Declined</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>
                  {studentRequests.filter(req => 
                    req.status === 'pending' || req.status === 'Pending' || 
                    req.status === 'admin_approved' || req.status === 'teacher_approved'
                  ).length}
                </div>
                <div style={styles.statLabel}>Pending</div>
              </div>
            </div>

            {/* Requests Table */}
            {studentRequests.length > 0 ? (
              <div>
                <h3 style={{ marginBottom: '15px', color: '#2c3e50' }}>Exit Request History</h3>
                <table style={styles.requestsTable}>
                  <thead>
                    <tr style={styles.requestsTableHeader}>
                      <th style={styles.requestsTableHeaderCell}>Date</th>
                      <th style={styles.requestsTableHeaderCell}>Time</th>
                      <th style={styles.requestsTableHeaderCell}>Reason</th>
                      <th style={styles.requestsTableHeaderCell}>Status</th>
                      <th style={styles.requestsTableHeaderCell}>Guard</th>
                      <th style={styles.requestsTableHeaderCell}>Submitted</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentRequests.map((request) => {
                      const getStatusColor = (status) => {
                        switch (status) {
                          case 'fully_approved': return '#4caf50';
                          case 'approved': return '#4caf50';
                          case 'Approved': return '#4caf50';
                          case 'declined': return '#f44336';
                          case 'Declined': return '#f44336';
                          case 'pending': return '#ffa500';
                          case 'Pending': return '#ffa500';
                          case 'admin_approved': return '#2196f3';
                          case 'teacher_approved': return '#9c27b0';
                          default: return '#6c757d';
                        }
                      };

                      const getStatusText = (status) => {
                        switch (status) {
                          case 'fully_approved': return 'Fully Approved';
                          case 'approved': return 'Approved';
                          case 'Approved': return 'Approved';
                          case 'declined': return 'Declined';
                          case 'Declined': return 'Declined';
                          case 'pending': return 'Pending';
                          case 'Pending': return 'Pending';
                          case 'admin_approved': return 'Admin Approved';
                          case 'teacher_approved': return 'Teacher Approved';
                          default: return status;
                        }
                      };

                      return (
                        <tr key={request._id} style={styles.requestsTableRow}>
                          <td style={styles.requestsTableCell}>{request.date || request.exitDate}</td>
                          <td style={styles.requestsTableCell}>{request.time}</td>
                          <td style={styles.requestsTableCell}>{request.reasonForExit || request.reason}</td>
                          <td style={styles.requestsTableCell}>
                            <span style={{
                              ...styles.statusBadge,
                              backgroundColor: getStatusColor(request.status)
                            }}>
                              {getStatusText(request.status)}
                            </span>
                          </td>
                          <td style={styles.requestsTableCell}>{request.guardName || 'N/A'}</td>
                          <td style={styles.requestsTableCell}>
                            {request.submittedAt 
                              ? new Date(request.submittedAt).toLocaleDateString()
                              : 'N/A'
                            }
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#666' }}>
                <p>No exit requests found for this student.</p>
              </div>
            )}

            {/* Action Buttons */}
            <div style={{ 
              display: 'flex', 
              gap: '15px', 
              justifyContent: 'center', 
              marginTop: '25px',
              paddingTop: '20px',
              borderTop: '1px solid #ecf0f1'
            }}>
              <button 
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#4caf50',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '500'
                }}
                onClick={() => {
                  closeDetailsModal();
                  handleStudentClick(selectedStudent);
                }}
              >
                ✏️ Edit Student
              </button>
              <button 
                style={{
                  padding: '10px 20px',
                  backgroundColor: '#666',
                  color: 'white',
                  border: 'none',
                  borderRadius: '5px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
                onClick={closeDetailsModal}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {showEditModal && selectedStudent && (
        <div style={styles.modalOverlay} onClick={closeEditModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {selectedStudent.profilePicture ? (
                  <img 
                    src={selectedStudent.profilePicture} 
                    alt="Profile" 
                    style={styles.modalProfilePicture}
                  />
                ) : (
                  <div style={styles.modalDefaultProfilePicture}>
                    👤
                  </div>
                )}
                <h2 style={styles.modalTitle}>Edit Student: {selectedStudent.firstName} {selectedStudent.lastName}</h2>
              </div>
              <button style={styles.closeButton} onClick={closeEditModal}>×</button>
            </div>
            
            <form onSubmit={handleEditSubmit} style={styles.form}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Student ID</label>
                <input
                  type="text"
                  style={styles.input}
                  value={editForm.studentID}
                  onChange={(e) => setEditForm({...editForm, studentID: e.target.value})}
                  placeholder="Enter student ID"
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
                <label style={styles.label}>Specific Year</label>
                <input
                  type="text"
                  style={styles.input}
                  value={editForm.specificYear}
                  onChange={(e) => setEditForm({...editForm, specificYear: e.target.value})}
                  placeholder="e.g., 1st Year, Grade 11"
                />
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
                    Default password: "password123" - Student should change this after first login
                  </small>
                </div>
              </div>

              {/* Profile Picture Note */}
              <div style={styles.passwordSection}>
                <h3 style={{ marginBottom: '15px', color: '#333' }}>Profile Picture</h3>
                <p style={{ color: '#666', margin: 0, lineHeight: '1.5' }}>
                  Students can upload their own profile pictures from their Profile page after logging in. 
                  The profile picture will be displayed in the students list and other areas of the system.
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
                    if (window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
                      handleDeleteStudent(selectedStudent._id);
                      closeEditModal();
                    }
                  }}
                >
                  🗑️ Delete Student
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

export default StudentsList;
