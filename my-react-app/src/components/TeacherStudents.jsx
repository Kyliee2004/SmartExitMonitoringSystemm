import React, { useState, useEffect } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function TeacherStudents() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [studentRequests, setStudentRequests] = useState([]);
  const teacherData = JSON.parse(localStorage.getItem('userData') || '{}');

  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      
      const response = await fetch('${API_URL}/students');
      if (response.ok) {
        const allStudents = await response.json();
        // Filter students based on teacher's department and position
        const filteredStudents = allStudents.filter(student => {
          if (teacherData.department === 'Highschool') {
            // For highschool teachers: match yearLevel='Highschool' and specificYear=teacher.position
            return student.yearLevel === 'Highschool' && student.specificYear === teacherData.position;
          } else if (teacherData.department === 'College') {
            // For college teachers: match yearLevel='College' and course=teacher.position
            return student.yearLevel === 'College' && student.course === teacherData.position;
          }
          return false;
        });
        setStudents(filteredStudents);
        setLoading(false);
      } else {
        console.error('Failed to fetch students');
        setLoading(false);
      }
      
      if (isRefresh) setRefreshing(false);
    } catch (error) {
      console.error('Error fetching students:', error);
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const handleStudentDetailsClick = async (student) => {
    setSelectedStudent(student);
    try {
      // Fetch exit requests for this specific student
      const response = await fetch(`${API_URL}/exit-requests/student/${student.studentID}`);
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

  const closeDetailsModal = () => {
    setShowDetailsModal(false);
    setSelectedStudent(null);
    setStudentRequests([]);
  };

  const filteredStudents = students.filter(student => {
    const fullName = `${student.firstName} ${student.middleName} ${student.lastName}`.toLowerCase();
    const course = student.course?.toLowerCase() || '';
    const email = student.email?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();

    return fullName.includes(searchLower) ||
           course.includes(searchLower) ||
           email.includes(searchLower);
  });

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
    headerStats: {
      display: 'flex',
      gap: '20px',
      fontSize: '14px',
    },
    statItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '5px 10px',
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: '15px',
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
      maxWidth: '1600px',
      margin: '0 auto',
    },
    teacherInfo: {
      backgroundColor: 'white',
      padding: '25px',
      borderRadius: '12px',
      marginBottom: '30px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0',
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
    },
    profilePicture: {
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #4a90e2',
    },
    defaultProfilePicture: {
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      backgroundColor: '#f0f0f0',
      border: '3px solid #4a90e2',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '24px',
      color: '#666',
    },
    teacherDetails: {
      flex: 1,
    },
    teacherName: {
      fontSize: '20px',
      fontWeight: 'bold',
      marginBottom: '5px',
      color: '#333',
    },
    teacherMeta: {
      fontSize: '14px',
      color: '#666',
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
    studentsCount: {
      backgroundColor: 'white',
      padding: '20px',
      borderRadius: '12px',
      marginBottom: '20px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0',
      textAlign: 'center',
    },
    countNumber: {
      fontSize: '36px',
      fontWeight: 'bold',
      color: '#4a90e2',
      marginBottom: '5px',
    },
    countLabel: {
      fontSize: '16px',
      color: '#666',
      fontWeight: '600',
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
    tableHeaderRow: {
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
    studentProfilePicture: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '2px solid #e9ecef',
    },
    studentDefaultProfilePicture: {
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
    noStudents: {
      textAlign: 'center',
      padding: '40px',
      color: '#666',
      fontSize: '18px',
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
          <div style={{ textAlign: 'center', padding: '40px', color: '#666', fontSize: '18px' }}>
            Loading students...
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
            onClick={() => navigate('/teacher-home')}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div>
            <h1 style={styles.headerTitle}>My Students</h1>
            <p style={styles.headerSubtitle}>View and manage your assigned students</p>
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
          <button
            style={styles.headerRefreshButton}
            onClick={() => fetchStudents(true)}
            title="Refresh Data"
            disabled={refreshing}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M1 4V10H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M23 20V14H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14L18.36 18.36A9 9 0 0 1 3.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div style={styles.container}>
        {/* Teacher Info Section */}
        <div style={styles.teacherInfo}>
          {teacherData?.profilePicture ? (
            <img
              src={teacherData.profilePicture}
              alt="Profile"
              style={styles.profilePicture}
            />
          ) : (
            <div style={styles.defaultProfilePicture}>
              👨‍🏫
            </div>
          )}
          <div style={styles.teacherDetails}>
            <div style={styles.teacherName}>
              {teacherData.firstName} {teacherData.lastName}
            </div>
            <div style={styles.teacherMeta}>
              Department: {teacherData.department} | Position: {teacherData.position}
            </div>
          </div>
        </div>

        {/* Students Count */}
        <div style={styles.studentsCount}>
          <div style={styles.countNumber}>{students.length}</div>
          <div style={styles.countLabel}>Total Students Assigned</div>
        </div>

        {/* Search Container */}
        <div style={styles.searchContainer}>
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <input
              type="text"
              placeholder="Search students by name, course, or email..."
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
        
        {filteredStudents.length > 0 ? (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={styles.th}>Student</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Course/Strand</th>
                  <th style={styles.th}>Year Level</th>
                  <th style={styles.th}>Contact Number</th>
                  <th style={styles.th}>Address</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((student) => (
                  <tr 
                    key={student._id} 
                    style={{...styles.tableRow, cursor: 'pointer'}}
                    onClick={() => handleStudentDetailsClick(student)}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                    title="Click to view student details and exit request history"
                  >
                    <td style={styles.td}>
                      <div style={styles.profileCell}>
                        {student.profilePicture ? (
                          <img 
                            src={student.profilePicture} 
                            alt="Profile" 
                            style={styles.studentProfilePicture}
                          />
                        ) : (
                          <div style={styles.studentDefaultProfilePicture}>
                            👤
                          </div>
                        )}
                        <div style={styles.studentInfo}>
                          <div style={styles.studentName}>
                            {student.firstName} {student.middleName} {student.lastName}
                          </div>
                          <div style={styles.studentDetails}>
                            ID: {student.studentID}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>{student.email}</td>
                    <td style={styles.td}>{student.course || 'N/A'}</td>
                    <td style={styles.td}>{student.specificYear || 'N/A'}</td>
                    <td style={styles.td}>{student.contactNumber || 'N/A'}</td>
                    <td style={styles.td}>{student.address || 'N/A'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={styles.noStudents}>
            {students.length === 0
              ? 'No students are currently assigned to your department and position.'
              : `No students found matching "${searchTerm}".`
            }
          </div>
        )}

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
                      style={{
                        width: '50px',
                        height: '50px',
                        borderRadius: '50%',
                        objectFit: 'cover',
                        border: '1px solid #ddd'
                      }}
                    />
                  ) : (
                    <div style={{
                      width: '50px',
                      height: '50px',
                      borderRadius: '50%',
                      backgroundColor: '#e0e0e0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '24px',
                      color: '#555'
                    }}>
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
                   <div>
                     <strong>Email:</strong> {selectedStudent.email}
                   </div>
                   <div>
                     <strong>Address:</strong> {selectedStudent.address}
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
      </div>
    </div>
  );
}

export default TeacherStudents;
