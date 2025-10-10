import React, { useState, useEffect } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function SecurityDashboard() {
  const navigate = useNavigate();
  const [exitRequests, setExitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showRequestModal, setShowRequestModal] = useState(false);

  useEffect(() => {
    // Check if user is authenticated as security
    const userType = localStorage.getItem('userType');
    if (userType !== 'security') {
      navigate('/login');
      return;
    }

    fetchExitRequests();

    // Set up periodic refresh every 30 seconds
    const interval = setInterval(() => {
      fetchExitRequests(true);
    }, 30000);
    
    return () => clearInterval(interval);
  }, [navigate]);

  const fetchExitRequests = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const response = await fetch(`${API_URL}/exit-requests`);
      const data = await response.json();
      setExitRequests(data);
    } catch (error) {
      console.error('Error fetching exit requests:', error);
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  const handleRequestClick = (request) => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  };

  const closeRequestModal = () => {
    setShowRequestModal(false);
    setSelectedRequest(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return '#27ae60';
      case 'declined': return '#e74c3c';
      case 'pending': return '#f39c12';
      case 'admin_approved': return '#2196f3';
      case 'teacher_approved': return '#9c27b0';
      case 'fully_approved': return '#4caf50';
      default: return '#95a5a6';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'approved': return 'Approved';
      case 'declined': return 'Denied';
      case 'pending': return 'Pending';
      case 'admin_approved': return 'Admin Approved';
      case 'teacher_approved': return 'Teacher Approved';
      case 'fully_approved': return 'Fully Approved';
      default: return 'Unknown';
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
    const studentName = `${request.firstName} ${request.lastName}`.toLowerCase();
    const studentID = request.studentID?.toLowerCase() || '';
    const reason = request.reasonForExit?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();

    return studentName.includes(searchLower) ||
           studentID.includes(searchLower) ||
           reason.includes(searchLower);
  });

  const stats = {
    total: exitRequests.length,
    approved: exitRequests.filter(req => req.status === 'fully_approved' || req.status === 'approved').length,
    pending: exitRequests.filter(req => req.status === 'pending' || req.status === 'admin_approved' || req.status === 'teacher_approved').length,
    denied: exitRequests.filter(req => req.status === 'declined').length,
  };

  const styles = {
    root: {
      backgroundColor: '#ecf0f1',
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
    securityBadge: {
      backgroundColor: '#e74c3c',
      color: 'white',
      padding: '5px 15px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 'bold',
      textTransform: 'uppercase',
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
    refreshButton: {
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
      backgroundColor: '#e74c3c',
      border: 'none',
      color: 'white',
      cursor: 'pointer',
      padding: '8px 16px',
      borderRadius: '6px',
      fontSize: '14px',
      fontWeight: 'bold',
      transition: 'background-color 0.2s',
    },
    container: {
      padding: '30px 40px',
      maxWidth: '1600px',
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
    // Card styles
    cardsContainer: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(400px, 1fr))',
      gap: '20px',
      padding: '0',
    },
    card: {
      backgroundColor: 'white',
      borderRadius: '12px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0',
      cursor: 'pointer',
      transition: 'all 0.3s ease',
      overflow: 'hidden',
    },
    cardHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '16px 20px',
      backgroundColor: '#f8f9fa',
      borderBottom: '1px solid #e0e0e0',
    },
    cardHeaderLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
    },
    cardHeaderRight: {
      display: 'flex',
      alignItems: 'center',
    },
    requestId: {
      fontSize: '16px',
      fontWeight: 'bold',
      color: '#2c3e50',
    },
    statusBadgeContainer: {
      display: 'flex',
      alignItems: 'center',
    },
    dateTime: {
      textAlign: 'right',
    },
    date: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#2c3e50',
    },
    time: {
      fontSize: '12px',
      color: '#7f8c8d',
    },
    studentInfo: {
      display: 'flex',
      alignItems: 'center',
      padding: '20px',
      gap: '15px',
    },
    studentAvatar: {
      flexShrink: 0,
    },
    avatarImage: {
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '3px solid #ecf0f1',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    },
    avatarPlaceholder: {
      width: '60px',
      height: '60px',
      borderRadius: '50%',
      backgroundColor: '#bdc3c7',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '3px solid #ecf0f1',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
    },
    avatarIcon: {
      fontSize: '24px',
      color: '#7f8c8d',
    },
    studentDetails: {
      flex: 1,
    },
    studentName: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#2c3e50',
      marginBottom: '4px',
    },
    studentId: {
      fontSize: '14px',
      color: '#7f8c8d',
      marginBottom: '2px',
    },
    studentCourse: {
      fontSize: '14px',
      color: '#34495e',
      fontWeight: '500',
    },
    reasonSection: {
      padding: '0 20px 20px 20px',
    },
    reasonLabel: {
      fontSize: '12px',
      fontWeight: '600',
      color: '#7f8c8d',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
      marginBottom: '6px',
    },
    reasonText: {
      fontSize: '14px',
      color: '#2c3e50',
      lineHeight: '1.4',
      backgroundColor: '#f8f9fa',
      padding: '10px 12px',
      borderRadius: '6px',
      border: '1px solid #e0e0e0',
    },
    approvalDetails: {
      padding: '0 20px 15px 20px',
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
    approvalItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '12px',
      color: '#7f8c8d',
    },
    approvalIcon: {
      fontSize: '14px',
    },
    approvalText: {
      fontSize: '12px',
    },
    cardFooter: {
      padding: '12px 20px',
      backgroundColor: '#f8f9fa',
      borderTop: '1px solid #e0e0e0',
      textAlign: 'center',
    },
    clickHint: {
      fontSize: '12px',
      color: '#7f8c8d',
      fontStyle: 'italic',
    },
    statusBadge: {
      padding: '6px 12px',
      borderRadius: '15px',
      color: 'white',
      fontWeight: 'bold',
      fontSize: '12px',
      textTransform: 'uppercase',
    },
    noData: {
      textAlign: 'center',
      padding: '40px',
      color: '#7f8c8d',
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
        <div style={{...styles.container, textAlign: 'center'}}>
          <div style={{fontSize: '18px', color: '#7f8c8d'}}>Loading security dashboard...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <div>
            <h1 style={styles.headerTitle}>🛡️ Security Dashboard</h1>
            <p style={styles.headerSubtitle}>Student Exit Request Monitoring System</p>
          </div>
          <span style={styles.securityBadge}>Security Access</span>
        </div>

        <div style={styles.headerRight}>
          <div style={styles.headerStats}>
            <div style={styles.statItem}>
              <span style={{color: '#27ae60'}}>✔</span>
              <span>{stats.approved} Approved</span>
            </div>
            <div style={styles.statItem}>
              <span style={{color: '#f39c12'}}>⏳</span>
              <span>{stats.pending} Pending</span>
            </div>
            <div style={styles.statItem}>
              <span style={{color: '#e74c3c'}}>✖</span>
              <span>{stats.denied} Denied</span>
            </div>
          </div>
                     <button
             style={styles.refreshButton}
             onClick={() => fetchExitRequests(true)}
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
                       <button
              style={styles.refreshButton}
              onClick={() => setSearchTerm('')}
              title="Clear Search"
              onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
              onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0h6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          <button
            style={styles.logoutButton}
            onClick={handleLogout}
            onMouseEnter={(e) => e.target.style.backgroundColor = '#c0392b'}
            onMouseLeave={(e) => e.target.style.backgroundColor = '#e74c3c'}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={styles.container}>
                 <div style={styles.searchContainer}>
           <div style={{ position: 'relative', display: 'inline-block' }}>
             <input
               type="text"
               placeholder="Search by student name, ID, or reason..."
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

        {filteredRequests.length === 0 ? (
          <div style={styles.noData}>
            {exitRequests.length === 0
              ? 'No exit requests found.'
              : `No requests found matching "${searchTerm}".`
            }
          </div>
        ) : (
          <div style={styles.cardsContainer}>
            {filteredRequests.map((request, index) => (
              <div
                key={request._id}
                style={styles.card}
                onClick={() => handleRequestClick(request)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-2px)';
                  e.currentTarget.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
                }}
              >
                {/* Card Header */}
                <div style={styles.cardHeader}>
                  <div style={styles.cardHeaderLeft}>
                    <div style={styles.requestId}>
                      #{String(index + 1).padStart(4, '0')}
                    </div>
                    <div style={styles.statusBadgeContainer}>
                      <span style={{
                        ...styles.statusBadge, 
                        backgroundColor: getApprovalStatus(request).color
                      }}>
                        {getApprovalStatus(request).icon} {getApprovalStatus(request).text}
                      </span>
                    </div>
                  </div>
                  <div style={styles.cardHeaderRight}>
                    <div style={styles.dateTime}>
                      <div style={styles.date}>{request.date}</div>
                      <div style={styles.time}>{request.time}</div>
                    </div>
                  </div>
                </div>

                {/* Student Info */}
                <div style={styles.studentInfo}>
                  <div style={styles.studentAvatar}>
                    {request.profilePicture ? (
                      <img 
                        src={request.profilePicture} 
                        alt="Student Profile" 
                        style={styles.avatarImage}
                      />
                    ) : (
                      <div style={styles.avatarPlaceholder}>
                        <span style={styles.avatarIcon}>👤</span>
                      </div>
                    )}
                  </div>
                  <div style={styles.studentDetails}>
                    <div style={styles.studentName}>
                      {request.firstName} {request.lastName}
                    </div>
                    <div style={styles.studentId}>
                      ID: {request.studentID}
                    </div>
                    <div style={styles.studentCourse}>
                      {request.course} - {request.yearLevel}
                    </div>
                  </div>
                </div>

                {/* Exit Reason */}
                <div style={styles.reasonSection}>
                  <div style={styles.reasonLabel}>Exit Reason:</div>
                  <div style={styles.reasonText}>{request.reasonForExit}</div>
                </div>

                {/* Approval Details */}
                <div style={styles.approvalDetails}>
                  {request.adminApproval?.approved && (
                    <div style={styles.approvalItem}>
                      <span style={styles.approvalIcon}>👨‍💼</span>
                      <span style={styles.approvalText}>
                        Admin: {request.adminApproval.adminResponse || 'Approved'}
                      </span>
                    </div>
                  )}
                  {request.teacherApproval?.approved && (
                    <div style={styles.approvalItem}>
                      <span style={styles.approvalIcon}>👨‍🏫</span>
                      <span style={styles.approvalText}>
                        Teacher: {request.teacherApproval.teacherResponse || 'Approved'}
                      </span>
                    </div>
                  )}
                </div>

                {/* Card Footer */}
                <div style={styles.cardFooter}>
                  <div style={styles.clickHint}>
                    Click to view full details
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Request Details Modal */}
      {showRequestModal && selectedRequest && (
        <div style={styles.modalOverlay} onClick={closeRequestModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>
                Request Details - #{String(filteredRequests.indexOf(selectedRequest) + 1).padStart(4, '0')}
              </h2>
              <button style={styles.closeButton} onClick={closeRequestModal}>×</button>
            </div>

            <div style={styles.modalDetailRow}>
              <span style={styles.modalDetailLabel}>Request ID:</span>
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
              <span style={styles.modalDetailValue}>{selectedRequest.reasonForExit}</span>
            </div>

            <div style={styles.modalDetailRow}>
              <span style={styles.modalDetailLabel}>Exit Date:</span>
              <span style={styles.modalDetailValue}>{selectedRequest.date}</span>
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
              <strong>🛡️ Security Verification Complete</strong><br />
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
  );
}

export default SecurityDashboard;
