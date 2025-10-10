import React, { useState, useEffect } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function StudentDashboard() {
  const navigate = useNavigate();
  const [exitRequests, setExitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [userData, setUserData] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // FORCE CACHE CLEAR: Ensure no cached data is used
    console.log('🔄 FORCING CACHE CLEAR FOR SECURITY');
    
    // Clear service worker cache if available
    if ('caches' in window) {
      caches.keys().then(cacheNames => {
        console.log('🔄 Clearing all cache stores:', cacheNames);
        cacheNames.forEach(cacheName => {
          caches.delete(cacheName);
        });
      });
    }
    
    // SECURITY: Check if user is authorized to access student dashboard
    const userType = localStorage.getItem('userType');
    const storedUserData = localStorage.getItem('userData');
    
    console.log('🔒 STUDENT DASHBOARD ACCESS CHECK:');
    console.log('   - User Type:', userType);
    console.log('   - Has User Data:', !!storedUserData);
    
    if (userType !== 'student') {
      console.error('🚨 UNAUTHORIZED ACCESS ATTEMPT TO STUDENT DASHBOARD');
      console.error('🚨 User type:', userType, '- Expected: student');
      alert('Unauthorized access! You do not have permission to view this page.');
      
      // Redirect based on user type
      if (userType === 'admin') {
        navigate('/dashboard');
      } else if (userType === 'teacher') {
        navigate('/teacher-dashboard');
      } else {
        navigate('/login');
      }
      return;
    }
    
    // Get student info from localStorage
    if (storedUserData) {
      const student = JSON.parse(storedUserData);
      console.log('🔒 FRONTEND: Verified student data:', student);
      setUserData(student);
      fetchStudentExitRequests(student.studentID);
    } else {
      console.log('🔒 FRONTEND: No user data, redirecting to login');
      navigate('/student-login');
    }
  }, [navigate]);

  const fetchStudentExitRequests = async (studentID, isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      
      // SECURITY: Validate that we're only fetching for the logged-in student
      const storedUserData = localStorage.getItem('userData');
      if (!storedUserData) {
        console.error('🚨 SECURITY: No user data found, redirecting to login');
        navigate('/student-login');
        return;
      }
      
      const currentStudent = JSON.parse(storedUserData);
      if (currentStudent.studentID !== studentID) {
        console.error('🚨 SECURITY: Attempted to fetch data for different student');
        alert('Security error: You can only view your own exit requests.');
        navigate('/student-login');
        return;
      }
      
      console.log('🔍 FRONTEND: Fetching exit requests for student ID:', studentID);
      console.log('🔍 FRONTEND: Student Course:', currentStudent.course);
      
      // CACHE BUSTING: Add timestamp and random number to prevent cached responses
      const cacheBuster = `timestamp=${Date.now()}&random=${Math.random()}`;
      const url = `${API_URL}/exit-requests/student/${studentID}?${cacheBuster}`;
      console.log('🔍 FRONTEND: URL being called:', url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        }
      });
      console.log('🔍 FRONTEND: Response status:', response.status);
      
      if (response.ok) {
        const data = await response.json();
        console.log('🔍 FRONTEND: Fetched exit requests data:', data);
        console.log('🔍 FRONTEND: Number of requests received:', data.length);
        console.log('🔍 FRONTEND: Request details:');
        data.forEach((request, index) => {
          console.log(`   ${index + 1}. StudentID: ${request.studentID}, Guard: ${request.guardName}, Current Student: ${studentID}`);
        });
        
        // SECURITY: Double-check that all returned requests belong to this student
        const invalidRequests = data.filter(request => request.studentID !== studentID);
        if (invalidRequests.length > 0) {
          console.error('🚨 SECURITY: Received requests for other students:', invalidRequests);
          console.error('🚨 SECURITY: Invalid requests details:', invalidRequests);
          alert('Security error: Invalid data received. Please contact administrator.');
          return;
        }
        
        // EMERGENCY ULTRA-STRICT FILTER: Block ALL wrong data immediately + DEPARTMENT ISOLATION
        console.log('🔒 EMERGENCY FILTER: Starting ultra-strict validation with DEPARTMENT ISOLATION');
        console.log('🔒 Expected StudentID:', studentID);
        console.log('🔒 Expected Course:', currentStudent.course);
        console.log('🔒 Received data count:', data.length);
        
        const emergencyFilteredRequests = [];
        data.forEach((request, index) => {
          console.log(`🔒 CHECKING REQUEST ${index + 1}:`);
          console.log(`   - Request StudentID: "${request.studentID}"`);
          console.log(`   - Expected StudentID: "${studentID}"`);
          console.log(`   - Request Course: "${request.course}"`);
          console.log(`   - Expected Course: "${currentStudent.course}"`);
          console.log(`   - Guard Name: "${request.guardName}"`);
          
          // Ultra-strict comparison with DEPARTMENT CHECK
          const reqID = String(request.studentID || '').trim();
          const expectedID = String(studentID || '').trim();
          const reqCourse = String(request.course || '').trim().toUpperCase();
          const expectedCourse = String(currentStudent.course || '').trim().toUpperCase();
          
          const isStudentIDMatch = reqID === expectedID;
          const isCourseMatch = reqCourse === expectedCourse;
          const isValidRequest = isStudentIDMatch && isCourseMatch;
          
          console.log(`   - Student ID Match: ${isStudentIDMatch}`);
          console.log(`   - Course Match: ${isCourseMatch}`);
          console.log(`   - FINAL VALIDATION: ${isValidRequest}`);
          
          if (isValidRequest) {
            console.log(`   ✅ APPROVED: Request belongs to current student with matching course`);
            emergencyFilteredRequests.push(request);
          } else {
            console.error(`   🚨 BLOCKED: Request does NOT belong to current student or wrong department`);
            if (!isStudentIDMatch) {
              console.error(`   🚨 SECURITY VIOLATION: Different Student ID`);
            }
            if (!isCourseMatch) {
              console.error(`   🚨 DEPARTMENT VIOLATION: Cross-department data breach detected!`);
              console.error(`   🚨 Student is ${expectedCourse} but seeing ${reqCourse} data!`);
            }
          }
        });
        
        console.log(`🔒 EMERGENCY FILTER RESULT: ${emergencyFilteredRequests.length}/${data.length} requests approved`);
        
        if (emergencyFilteredRequests.length !== data.length) {
          console.error('🚨 SECURITY ALERT: Some requests were blocked due to data integrity issues');
          console.error('🚨 This indicates a backend security problem that needs immediate attention');
        }
        
        setExitRequests(emergencyFilteredRequests);
      } else {
        const errorText = await response.text();
        console.error('Failed to fetch exit requests:', errorText);
        if (!isRefresh) {
          alert('Failed to fetch exit requests. Please check console for details.');
        }
      }
      
      if (isRefresh) setRefreshing(false);
    } catch (error) {
      console.error('Error fetching exit requests:', error);
      if (!isRefresh) {
        alert('Error fetching exit requests. Please check console for details.');
      }
      if (isRefresh) setRefreshing(false);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/student-login');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffa500';
      case 'approved': return '#4caf50';
      case 'declined': return '#f44336';
      default: return '#666';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending': return 'Waiting for Approval';
      case 'approved': return 'Approved';
      case 'declined': return 'Declined';
      default: return 'Unknown';
    }
  };

  const filteredRequests = exitRequests.filter(request => {
    const reason = request.reasonForExit?.toLowerCase() || '';
    const guardName = request.guardName?.toLowerCase() || '';
    const status = request.status?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();

    return reason.includes(searchLower) ||
           guardName.includes(searchLower) ||
           status.includes(searchLower);
  });

  const stats = {
    total: exitRequests.length,
    pending: exitRequests.filter(req => req.status === 'pending').length,
    approved: exitRequests.filter(req => req.status === 'approved').length,
    declined: exitRequests.filter(req => req.status === 'declined').length,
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
    studentInfo: {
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
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #4a90e2',
    },
    defaultProfilePicture: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      backgroundColor: '#f0f0f0',
      border: '3px solid #4a90e2',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '32px',
      color: '#666',
    },
    studentDetails: {
      flex: 1,
    },
    studentName: {
      fontSize: '24px',
      fontWeight: 'bold',
      marginBottom: '5px',
      color: '#333',
    },
    studentMeta: {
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
    statusBadge: {
      padding: '6px 12px',
      borderRadius: '15px',
      color: 'white',
      fontWeight: 'bold',
      fontSize: '12px',
      textTransform: 'uppercase',
      display: 'inline-block',
      minWidth: '80px',
      textAlign: 'center',
    },
    tableProfilePicture: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '2px solid #e9ecef',
    },
    tableDefaultProfilePicture: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      backgroundColor: '#e9ecef',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '20px',
      color: '#6c757d',
      border: '2px solid #e9ecef',
    },
    noRequests: {
      textAlign: 'center',
      padding: '40px',
      color: '#666',
      fontSize: '18px',
    },
    quickActions: {
      backgroundColor: 'white',
      padding: '25px',
      borderRadius: '12px',
      marginBottom: '30px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0',
    },
    quickActionsTitle: {
      fontSize: '18px',
      fontWeight: 'bold',
      marginBottom: '20px',
      color: '#333',
    },
    actionButtons: {
      display: 'flex',
      gap: '15px',
      flexWrap: 'wrap',
    },
    actionButton: {
      padding: '12px 24px',
      backgroundColor: '#4a90e2',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '600',
      transition: 'background-color 0.3s ease, transform 0.2s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    secondaryButton: {
      backgroundColor: '#6c757d',
    },
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={{ textAlign: 'center', padding: '40px', color: '#666', fontSize: '18px' }}>
            Loading your exit request history...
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
            <h1 style={styles.headerTitle}>My Dashboard</h1>
            <p style={styles.headerSubtitle}>View your exit request history and status</p>
          </div>
        </div>

        <div style={styles.headerRight}>
          <div style={styles.headerStats}>
            <div style={styles.statItem}>
              <span>📋</span>
              <span>{stats.total} Total</span>
            </div>
            <div style={styles.statItem}>
              <span style={{color: '#ffa500'}}>⏳</span>
              <span>{stats.pending} Pending</span>
            </div>
            <div style={styles.statItem}>
              <span style={{color: '#4caf50'}}>✔</span>
              <span>{stats.approved} Approved</span>
            </div>
          </div>
          <button
            style={styles.headerRefreshButton}
            onClick={() => userData && fetchStudentExitRequests(userData.studentID, true)}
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
        </div>
      </div>

      <div style={styles.container}>
        {/* Student Info Section */}
        {userData && (
          <div style={styles.studentInfo}>
            {userData.profilePicture ? (
              <img 
                src={userData.profilePicture} 
                alt="Profile" 
                style={styles.profilePicture}
              />
            ) : (
              <div style={styles.defaultProfilePicture}>
                👤
              </div>
            )}
            <div style={styles.studentDetails}>
              <div style={styles.studentName}>
                Welcome, {userData.firstName} {userData.lastName}!
              </div>
              <div style={styles.studentMeta}>
                Student ID: {userData.studentID} | Course: {userData.course}
              </div>
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div style={styles.quickActions}>
          <h3 style={styles.quickActionsTitle}>Quick Actions</h3>
          <div style={styles.actionButtons}>
            <button
              style={styles.actionButton}
              onClick={() => navigate('/exit-form')}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#357abd';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#4a90e2';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 5V19M5 12H19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Submit New Request
            </button>
            <button
              style={{...styles.actionButton, ...styles.secondaryButton}}
              onClick={() => navigate('/profile')}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#5a6268';
                e.target.style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#6c757d';
                e.target.style.transform = 'translateY(0)';
              }}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Edit Profile
            </button>
          </div>
        </div>

        {/* Search Container */}
        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search by reason, guard name, or status..."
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
        
        {filteredRequests.length === 0 ? (
          <div style={styles.noRequests}>
            {exitRequests.length === 0
              ? 'No exit requests found. Submit your first exit request from the Exit Form page.'
              : `No requests found matching "${searchTerm}".`
            }
          </div>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={styles.th}>Photo</th>
                  <th style={styles.th}>Request Details</th>
                  <th style={styles.th}>Reason</th>
                  <th style={styles.th}>Date & Time</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Admin Response</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr 
                    key={request._id} 
                    style={styles.tableRow}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                  >
                    <td style={styles.td}>
                      {request.profilePicture ? (
                        <img 
                          src={request.profilePicture} 
                          alt="Profile" 
                          style={styles.tableProfilePicture}
                        />
                      ) : (
                        <div style={styles.tableDefaultProfilePicture}>
                          👤
                        </div>
                      )}
                    </td>
                    <td style={styles.td}>
                      <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                        Guard: {request.guardName || 'N/A'}
                      </div>
                      <div style={{ fontSize: '12px', color: '#666' }}>
                        Emergency Contact: {request.emergencyContact}
                      </div>
                    </td>
                    <td style={styles.td}>{request.reasonForExit}</td>
                    <td style={styles.td}>
                      <div style={{ fontWeight: '600' }}>{request.date}</div>
                      <div style={{ fontSize: '12px', color: '#666' }}>{request.time}</div>
                    </td>
                    <td style={styles.td}>
                      <span 
                        style={{
                          ...styles.statusBadge,
                          backgroundColor: getStatusColor(request.status)
                        }}
                      >
                        {getStatusText(request.status)}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {request.status === 'pending' ? (
                        <em style={{ color: '#666' }}>Waiting for admin review...</em>
                      ) : (
                        <div>
                          <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                            {request.adminResponse}
                          </div>
                          <div style={{ fontSize: '12px', color: '#666' }}>
                            {request.respondedAt ? new Date(request.respondedAt).toLocaleString() : 'N/A'}
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default StudentDashboard;
