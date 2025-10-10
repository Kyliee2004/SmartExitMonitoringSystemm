import React, { useState, useEffect } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function TeacherApprovalPage() {
  const navigate = useNavigate();
  const [exitRequests, setExitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showRequestModal, setShowRequestModal] = useState(false);
  const teacherData = JSON.parse(localStorage.getItem('userData') || '{}');

  useEffect(() => {
    fetchTeacherExitRequests();
  }, []);

  const fetchTeacherExitRequests = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      
      const response = await fetch(`${API_URL}/exit-requests/teacher/${teacherData.teacherID}`);
      if (response.ok) {
        const data = await response.json();
        setExitRequests(data);
        setLoading(false);
      } else {
        console.error('Failed to fetch exit requests');
        setLoading(false);
      }
      
      if (isRefresh) setRefreshing(false);
    } catch (error) {
      console.error('Error fetching exit requests:', error);
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  const handleApproval = async (requestId, status) => {
    try {
      const response = await fetch(`${API_URL}/exit-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: status,
          teacherID: teacherData.teacherID,
          teacherResponse: status === 'approved' ? 'Request approved by teacher' : 'Request declined by teacher'
        }),
      });

      if (response.ok) {
        const updatedRequest = await response.json();
        
        // Show appropriate message based on dual approval status
        if (updatedRequest.status === 'fully_approved') {
          alert('Exit request fully approved! Both admin and teacher have approved.');
        } else if (updatedRequest.status === 'teacher_approved') {
          alert('Teacher approval recorded! Waiting for admin approval.');
        } else if (updatedRequest.status === 'declined') {
          alert('Exit request declined.');
        }
        
        // Refresh the list
        fetchTeacherExitRequests();
      } else {
        alert('Error updating request status.');
      }
    } catch (error) {
      console.error('Error updating request:', error);
      alert('Error updating request status.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  };

  const closeRequestModal = () => {
    setShowRequestModal(false);
    setSelectedRequest(null);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffa500';
      case 'admin_approved': return '#2196f3';
      case 'teacher_approved': return '#9c27b0';
      case 'fully_approved': return '#4caf50';
      case 'approved': return '#4caf50'; // Legacy support
      case 'declined': return '#f44336';
      case 'Pending': return '#ffa500'; // Legacy support
      case 'Approved': return '#4caf50'; // Legacy support
      case 'Declined': return '#f44336'; // Legacy support
      default: return '#6c757d';
    }
  };

  const getStatusDisplayText = (status) => {
    switch (status) {
      case 'pending': return 'Pending';
      case 'admin_approved': return 'Admin Approved';
      case 'teacher_approved': return 'Teacher Approved';
      case 'fully_approved': return 'Fully Approved';
      case 'approved': return 'Approved'; // Legacy support
      case 'declined': return 'Declined';
      case 'Pending': return 'Pending'; // Legacy support
      case 'Approved': return 'Approved'; // Legacy support
      case 'Declined': return 'Declined'; // Legacy support
      default: return status;
    }
  };

  const getApprovalStatus = (request) => {
    const adminApproved = request.adminApproval?.approved || false;
    const teacherApproved = request.teacherApproval?.approved || false;
    
    if (request.status === 'declined') {
      return { text: 'Declined', color: '#e74c3c', icon: '❌' };
    }
    
    if (adminApproved && teacherApproved) {
      return { text: 'Fully Approved', color: '#4caf50', icon: '✅' };
    } else if (adminApproved) {
      return { text: 'Admin Approved', color: '#2196f3', icon: '👨‍💼' };
    } else if (teacherApproved) {
      return { text: 'Teacher Approved', color: '#9c27b0', icon: '👨‍🏫' };
    } else {
      return { text: 'Pending', color: '#f39c12', icon: '⏳' };
    }
  };

  const filteredRequests = exitRequests.filter(request => {
    const studentName = request.studentName?.toLowerCase() || '';
    const course = request.course?.toLowerCase() || '';
    const reason = request.reason?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();

    return studentName.includes(searchLower) ||
           course.includes(searchLower) ||
           reason.includes(searchLower);
  });

  const stats = {
    total: exitRequests.length,
    pending: exitRequests.filter(req => req.status === 'pending' || req.status === 'Pending').length,
    approved: exitRequests.filter(req => req.status === 'fully_approved' || req.status === 'approved' || req.status === 'Approved').length,
    declined: exitRequests.filter(req => req.status === 'declined' || req.status === 'Declined').length,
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
    actionButton: {
      padding: '8px 16px',
      margin: '0 4px',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: '600',
      transition: 'all 0.2s ease',
    },
    approveButton: {
      backgroundColor: '#4caf50',
      color: 'white',
    },
    declineButton: {
      backgroundColor: '#f44336',
      color: 'white',
    },
    noRequests: {
      textAlign: 'center',
      padding: '40px',
      color: '#666',
      fontSize: '18px',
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
      borderBottom: '2px solid #ecf0f1',
      paddingBottom: '15px',
    },
    modalTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#2c3e50',
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#7f8c8d',
      padding: '5px',
    },
    modalDetailRow: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '15px',
      padding: '10px 0',
      borderBottom: '1px solid #ecf0f1',
    },
    modalDetailLabel: {
      fontWeight: '600',
      color: '#2c3e50',
      minWidth: '150px',
    },
    modalDetailValue: {
      color: '#34495e',
      textAlign: 'right',
      flex: 1,
    },
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={{ textAlign: 'center', padding: '40px', color: '#666', fontSize: '18px' }}>
            Loading exit requests...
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
            <h1 style={styles.headerTitle}>Exit Request Approvals</h1>
            <p style={styles.headerSubtitle}>Review and approve student exit requests</p>
          </div>
        </div>

        <div style={styles.headerRight}>
          <div style={styles.headerStats}>
            <div style={styles.statItem}>
              <span style={{color: '#ffa500'}}>⏳</span>
              <span>{stats.pending} Pending</span>
            </div>
            <div style={styles.statItem}>
              <span style={{color: '#4caf50'}}>✔</span>
              <span>{stats.approved} Approved</span>
            </div>
            <div style={styles.statItem}>
              <span style={{color: '#f44336'}}>✖</span>
              <span>{stats.declined} Declined</span>
            </div>
          </div>
          <button
            style={styles.headerRefreshButton}
            onClick={() => fetchTeacherExitRequests(true)}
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

        {/* Search Container */}
        <div style={styles.searchContainer}>
          <input
            type="text"
            placeholder="Search by student name, course, or reason..."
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
        
        {filteredRequests.length > 0 ? (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={styles.th}>Student Name</th>
                  <th style={styles.th}>Course/Strand</th>
                  <th style={styles.th}>Year Level</th>
                  <th style={styles.th}>Exit Date</th>
                  <th style={styles.th}>Time</th>
                  <th style={styles.th}>Reason</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((request) => (
                  <tr 
                    key={request._id} 
                    style={styles.tableRow}
                    onClick={() => handleRequestClick(request)}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'white'}
                    style={{...styles.tableRow, cursor: 'pointer'}}
                  >
                    <td style={styles.td}>
                      <div style={{ fontWeight: '600' }}>
                        {request.firstName} {request.lastName}
                      </div>
                      <small style={{color: '#7f8c8d'}}>ID: {request.studentID}</small>
                    </td>
                    <td style={styles.td}>{request.course || 'N/A'}</td>
                    <td style={styles.td}>{request.yearLevel || 'N/A'}</td>
                    <td style={styles.td}>{request.date || request.exitDate}</td>
                    <td style={styles.td}>{request.time}</td>
                    <td style={styles.td}>{request.reasonForExit || request.reason}</td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                        <span style={{
                          ...styles.statusBadge,
                          backgroundColor: getApprovalStatus(request).color
                        }}>
                          {getApprovalStatus(request).icon} {getApprovalStatus(request).text}
                        </span>
                        {/* Show approval details */}
                        <div style={{ fontSize: '10px', color: '#7f8c8d' }}>
                          {request.adminApproval?.approved && (
                            <div>👨‍💼 Admin: {request.adminApproval.adminResponse || 'Approved'}</div>
                          )}
                          {request.teacherApproval?.approved && (
                            <div>👨‍🏫 Teacher: {request.teacherApproval.teacherResponse || 'Approved'}</div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      {(request.status === 'pending' || request.status === 'Pending' || request.status === 'admin_approved') ? (
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            style={{ ...styles.actionButton, ...styles.approveButton }}
                            onClick={() => handleApproval(request._id, 'approved')}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#45a049'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#4caf50'}
                          >
                            ✓ Approve
                          </button>
                          <button
                            style={{ ...styles.actionButton, ...styles.declineButton }}
                            onClick={() => handleApproval(request._id, 'declined')}
                            onMouseEnter={(e) => e.target.style.backgroundColor = '#da190b'}
                            onMouseLeave={(e) => e.target.style.backgroundColor = '#f44336'}
                          >
                            ✗ Decline
                          </button>
                        </div>
                      ) : (
                        <div style={{ fontSize: '12px', color: '#6c757d' }}>
                          <div><strong>Status:</strong> {getStatusDisplayText(request.status)}</div>
                          {request.teacherApproval && (
                            <div><strong>Teacher:</strong> {request.teacherApproval.approved ? 'Approved' : 'Declined'}</div>
                          )}
                          {request.adminApproval && (
                            <div><strong>Admin:</strong> {request.adminApproval.approved ? 'Approved' : 'Declined'}</div>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={styles.noRequests}>
            {exitRequests.length === 0
              ? 'No exit requests found for your department.'
              : `No requests found matching "${searchTerm}".`
            }
          </div>
        )}

        {/* Request Details Modal */}
        {showRequestModal && selectedRequest && (
          <div style={styles.modalOverlay} onClick={closeRequestModal}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>
                  Request Details - {selectedRequest.firstName} {selectedRequest.lastName}
                </h2>
                <button style={styles.closeButton} onClick={closeRequestModal}>×</button>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Request Status:</span>
                <span style={styles.modalDetailValue}>
                  <span style={{
                    ...styles.statusBadge, 
                    backgroundColor: getApprovalStatus(selectedRequest).color
                  }}>
                    {getApprovalStatus(selectedRequest).icon} {getApprovalStatus(selectedRequest).text}
                  </span>
                </span>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Student:</span>
                <span style={styles.modalDetailValue}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                      {selectedRequest.profilePicture ? (
                        <img 
                          src={selectedRequest.profilePicture} 
                          alt="Student Profile" 
                          style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '8px',
                            objectFit: 'cover',
                            border: '3px solid #ecf0f1',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                          }}
                        />
                      ) : (
                        <div style={{
                          width: '80px',
                          height: '80px',
                          borderRadius: '8px',
                          backgroundColor: '#bdc3c7',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          border: '3px solid #ecf0f1',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                        }}>
                          <span style={{ fontSize: '24px', color: '#7f8c8d' }}>👤</span>
                        </div>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' }}>
                      <strong style={{ fontSize: '16px', marginBottom: '4px', textAlign: 'left' }}>{selectedRequest.firstName} {selectedRequest.lastName}</strong>
                      <span style={{ color: '#7f8c8d', fontSize: '14px', textAlign: 'left' }}>ID: {selectedRequest.studentID}</span>
                    </div>
                  </div>
                </span>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Student Type:</span>
                <span style={styles.modalDetailValue}>{selectedRequest.studentType || 'Student'}</span>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Course/Year Level:</span>
                <span style={styles.modalDetailValue}>{selectedRequest.course} - {selectedRequest.yearLevel}</span>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Reason for Exit:</span>
                <span style={styles.modalDetailValue}>{selectedRequest.reasonForExit || selectedRequest.reason}</span>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Exit Date:</span>
                <span style={styles.modalDetailValue}>{selectedRequest.date || selectedRequest.exitDate}</span>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Exit Time:</span>
                <span style={styles.modalDetailValue}>{selectedRequest.time}</span>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Emergency Contact:</span>
                <span style={styles.modalDetailValue}>{selectedRequest.emergencyContact || 'Not provided'}</span>
              </div>

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Guard on Duty:</span>
                <span style={styles.modalDetailValue}>{selectedRequest.guardName || 'Not specified'}</span>
              </div>

              {/* Teacher Approval Details */}
              {selectedRequest.teacherApproval && (
                <>
                  <div style={styles.modalDetailRow}>
                    <span style={styles.modalDetailLabel}>Teacher Approval:</span>
                    <span style={styles.modalDetailValue}>
                      <span style={{ 
                        color: selectedRequest.teacherApproval.approved ? '#4caf50' : '#e74c3c',
                        fontWeight: 'bold'
                      }}>
                        {selectedRequest.teacherApproval.approved ? '✅ Approved' : '❌ Declined'}
                      </span>
                    </span>
                  </div>
                  {selectedRequest.teacherApproval.teacherResponse && (
                    <div style={styles.modalDetailRow}>
                      <span style={styles.modalDetailLabel}>Teacher Response:</span>
                      <span style={styles.modalDetailValue}>{selectedRequest.teacherApproval.teacherResponse}</span>
                    </div>
                  )}
                  {selectedRequest.teacherApproval.respondedAt && (
                    <div style={styles.modalDetailRow}>
                      <span style={styles.modalDetailLabel}>Teacher Responded:</span>
                      <span style={styles.modalDetailValue}>
                        {new Date(selectedRequest.teacherApproval.respondedAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </>
              )}

              {/* Admin Approval Details */}
              {selectedRequest.adminApproval && (
                <>
                  <div style={styles.modalDetailRow}>
                    <span style={styles.modalDetailLabel}>Admin Approval:</span>
                    <span style={styles.modalDetailValue}>
                      <span style={{ 
                        color: selectedRequest.adminApproval.approved ? '#4caf50' : '#e74c3c',
                        fontWeight: 'bold'
                      }}>
                        {selectedRequest.adminApproval.approved ? '✅ Approved' : '❌ Declined'}
                      </span>
                    </span>
                  </div>
                  {selectedRequest.adminApproval.adminResponse && (
                    <div style={styles.modalDetailRow}>
                      <span style={styles.modalDetailLabel}>Admin Response:</span>
                      <span style={styles.modalDetailValue}>{selectedRequest.adminApproval.adminResponse}</span>
                    </div>
                  )}
                  {selectedRequest.adminApproval.respondedAt && (
                    <div style={styles.modalDetailRow}>
                      <span style={styles.modalDetailLabel}>Admin Responded:</span>
                      <span style={styles.modalDetailValue}>
                        {new Date(selectedRequest.adminApproval.respondedAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </>
              )}

              {/* Legacy admin response for backward compatibility */}
              {selectedRequest.adminResponse && !selectedRequest.adminApproval && (
                <div style={styles.modalDetailRow}>
                  <span style={styles.modalDetailLabel}>Admin Response:</span>
                  <span style={styles.modalDetailValue}>{selectedRequest.adminResponse}</span>
                </div>
              )}

              <div style={styles.modalDetailRow}>
                <span style={styles.modalDetailLabel}>Request Submitted:</span>
                <span style={styles.modalDetailValue}>
                  {selectedRequest.submittedAt 
                    ? new Date(selectedRequest.submittedAt).toLocaleString() 
                    : 'N/A'
                  }
                </span>
              </div>

              <div style={{
                marginTop: '20px',
                padding: '15px',
                backgroundColor: '#ecf0f1',
                borderRadius: '8px',
                textAlign: 'center',
                color: '#7f8c8d',
                fontSize: '14px'
              }}>
                <strong>👨‍🏫 Teacher Review Complete</strong><br />
                <span style={{ fontSize: '12px' }}>
                  {getApprovalStatus(selectedRequest).text === 'Fully Approved' 
                    ? '✅ Student can proceed with exit - Both teacher and admin have approved'
                    : getApprovalStatus(selectedRequest).text === 'Declined'
                    ? '❌ Exit request has been declined'
                    : '⏳ Waiting for complete approval process'
                  }
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default TeacherApprovalPage;
