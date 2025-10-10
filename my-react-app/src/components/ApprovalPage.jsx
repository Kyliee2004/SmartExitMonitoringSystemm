import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import FormEditor from './FormEditor';

function ApprovalPage() {
  const navigate = useNavigate();
  const [exitRequests, setExitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showFormEditor, setShowFormEditor] = useState(false);

  // EMERGENCY SECURITY: Immediate access control for admin approval page
  useEffect(() => {
    const emergencyAccessCheck = () => {
      console.log('🚨 EMERGENCY ACCESS CHECK FOR ADMIN APPROVAL PAGE');
      
      const userType = localStorage.getItem('userType');
      const userData = localStorage.getItem('userData');
      const allLocalStorage = {};
      
      // Get all localStorage data for debugging
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        allLocalStorage[key] = localStorage.getItem(key);
      }
      
      console.log('🔍 COMPLETE LOCALSTORAGE DUMP:', allLocalStorage);
      console.log('🔍 User Type:', userType);
      console.log('🔍 User Data:', userData);
      
      // IMMEDIATE BLOCK: If not explicitly admin, redirect immediately
      if (userType !== 'admin') {
        console.error('🚨 BLOCKING NON-ADMIN ACCESS TO APPROVAL PAGE');
        console.error('🚨 Detected user type:', userType);
        
        // Show alert and redirect immediately
        alert(`UNAUTHORIZED ACCESS BLOCKED!\nYou are logged in as: ${userType || 'unknown'}\nThis page is for ADMINS ONLY.\nRedirecting you to the correct page...`);
        
        // Force immediate redirect with multiple methods
        setTimeout(() => {
          window.location.href = '/student-dashboard';
        }, 100);
        
        // Also try React Router navigation as backup
        setTimeout(() => {
          navigate('/student-dashboard');
        }, 200);
        
        // And try direct URL change as final backup
        setTimeout(() => {
          window.location.replace('/student-dashboard');
        }, 500);
        
        return;
      }
      
      console.log('✅ Admin access confirmed');
    };
    
    // Run immediately when component mounts
    emergencyAccessCheck();
  }, [navigate]);

  useEffect(() => {
    fetchExitRequests();
    
    // Set up periodic refresh to catch profile picture updates
    const interval = setInterval(() => {
      fetchExitRequests();
    }, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const fetchExitRequests = async () => {
    try {
      console.log('🔄 FETCHING: Getting exit requests from server');
      
      // Add cache-busting parameter to prevent caching
      const timestamp = Date.now();
      const response = await fetch(`http://localhost:5000/exit-requests?t=${timestamp}`, {
        method: 'GET',
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      
      const data = await response.json();
      console.log('🔄 FETCHED:', data.length, 'exit requests');
      
      setExitRequests(data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching exit requests:', error);
      setLoading(false);
    }
  };

  const handleApproval = async (requestId, status, adminResponse) => {
    try {
      const response = await fetch(`http://localhost:5000/exit-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status, adminResponse }),
      });

      if (response.ok) {
        const updatedRequest = await response.json();
        
        // Add to admin dashboard only if fully approved or declined
        if (updatedRequest.status === 'fully_approved' || updatedRequest.status === 'declined') {
          await addToAdminDashboard(requestId, updatedRequest.status, adminResponse);
        }
        
        // Refresh the list
        fetchExitRequests();
        
        // Show appropriate message based on dual approval status
        if (updatedRequest.status === 'fully_approved') {
          alert('Exit request fully approved! Both admin and teacher have approved.');
        } else if (updatedRequest.status === 'admin_approved') {
          alert('Admin approval recorded! Waiting for teacher approval.');
        } else if (updatedRequest.status === 'declined') {
          alert('Exit request declined.');
        }
        
        setShowModal(false);
        setSelectedRequest(null);
      } else {
        alert('Failed to update request status.');
      }
    } catch (error) {
      console.error('Error updating request:', error);
      alert('Error updating request status.');
    }
  };

  const addToAdminDashboard = async (requestId, status, adminResponse) => {
    try {
      // Find the request details
      const request = exitRequests.find(req => req._id === requestId);
      if (!request) return;

      // Add to dashboard (you can modify this endpoint as needed)
      const dashboardResponse = await fetch('http://localhost:5000/admin-dashboard', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requestId,
          studentName: `${request.firstName} ${request.lastName}`,
          studentID: request.studentID,
          reason: request.reasonForExit,
          date: request.date,
          time: request.time,
          status,
          adminResponse,
          processedAt: new Date().toISOString(),
          guardName: request.guardName,
          emergencyContact: request.emergencyContact
        }),
      });

      if (!dashboardResponse.ok) {
        console.error('Failed to add to admin dashboard');
      }
    } catch (error) {
      console.error('Error adding to admin dashboard:', error);
    }
  };

  const clearApprovalHistory = async () => {
    try {
      console.log('🗑️ FRONTEND: Starting to clear all exit requests');
      
      const response = await fetch('http://localhost:5000/exit-requests/clear-history', {
        method: 'DELETE',
      });

      if (response.ok) {
        const result = await response.json();
        console.log('🗑️ FRONTEND: Clear result:', result);
        
        // Immediately clear the frontend state
        setExitRequests([]);
        
        // Close the modal first
        setShowClearConfirm(false);
        
        // Show success message
        alert(`Successfully cleared ${result.deletedCount || 'all'} exit requests!`);
        
        // Force refresh the list multiple times to ensure it updates
        setTimeout(() => {
          fetchExitRequests();
        }, 100);
        
        setTimeout(() => {
          fetchExitRequests();
        }, 500);
        
        // Also force a page reload as final backup
        setTimeout(() => {
          window.location.reload();
        }, 1000);
      } else {
        const errorText = await response.text();
        console.error('🗑️ FRONTEND: Failed to clear history:', errorText);
        alert(`Failed to clear approval history: ${errorText}`);
      }
    } catch (error) {
      console.error('🗑️ FRONTEND: Error clearing history:', error);
      alert(`Error clearing approval history: ${error.message}`);
    }
  };

  const handleRequestClick = (request) => {
    console.log('Selected request data:', request); // Debug log
    setSelectedRequest(request);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedRequest(null);
  };

  const handleFormConfigSave = (newConfig) => {
    console.log('Form configuration updated:', newConfig);
    alert('Form configuration saved successfully!');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return '#ffa500';
      case 'admin_approved': return '#2196f3';
      case 'teacher_approved': return '#9c27b0';
      case 'fully_approved': return '#4caf50';
      case 'approved': return '#4caf50'; // Legacy support
      case 'declined': return '#f44336';
      default: return '#666';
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
      default: return status;
    }
  };

  const getApprovalStatus = (request) => {
    const adminApproved = request.adminApproval?.approved || false;
    const teacherApproved = request.teacherApproval?.approved || false;
    
    if (request.status === 'declined') {
      return { text: 'Declined', color: '#f44336', icon: '❌' };
    }
    
    if (adminApproved && teacherApproved) {
      return { text: 'Fully Approved', color: '#4caf50', icon: '✅' };
    } else if (adminApproved) {
      return { text: 'Admin Approved', color: '#2196f3', icon: '👨‍💼' };
    } else if (teacherApproved) {
      return { text: 'Teacher Approved', color: '#9c27b0', icon: '👨‍🏫' };
    } else {
      return { text: 'Pending', color: '#ffa500', icon: '⏳' };
    }
  };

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
    container: {
      padding: '30px 40px',
      maxWidth: '1400px',
      margin: '0 auto',
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: '30px',
      color: '#333',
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
    tableRowHover: {
      backgroundColor: '#f8f9fa',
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
    reasonCell: {
      maxWidth: '200px',
      overflow: 'hidden',
      textOverflow: 'ellipsis',
      whiteSpace: 'nowrap',
    },
    dateTimeCell: {
      fontSize: '13px',
      color: '#495057',
    },
    actionsCell: {
      display: 'flex',
      gap: '8px',
      alignItems: 'center',
    },
    statusBadge: {
      padding: '5px 10px',
      borderRadius: '15px',
      color: 'white',
      fontWeight: '600',
      fontSize: '12px',
      textTransform: 'uppercase',
    },
    actionButtons: {
      display: 'flex',
      gap: '10px',
      flexWrap: 'wrap',
    },
    approveButton: {
      padding: '8px 16px',
      backgroundColor: '#4caf50',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
    },
    declineButton: {
      padding: '8px 16px',
      backgroundColor: '#f44336',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: '14px',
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
      maxWidth: '700px',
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
    detailRow: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '15px',
      padding: '10px 0',
      borderBottom: '1px solid #f0f0f0',
    },
    detailLabel: {
      fontWeight: '600',
      color: '#333',
      minWidth: '150px',
    },
    detailValue: {
      color: '#666',
      textAlign: 'right',
      flex: 1,
    },
    modalActions: {
      marginTop: '30px',
      paddingTop: '20px',
      borderTop: '2px solid #eee',
      display: 'flex',
      gap: '15px',
      justifyContent: 'center',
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
    headerClearButton: {
      backgroundColor: 'rgba(231,76,60,0.8)',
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
    backButton: {
      position: 'absolute',
      top: '20px',
      left: '20px',
      width: '50px',
      height: '50px',
      cursor: 'pointer',
      backgroundColor: '#4a90e2',
      color: 'white',
      border: 'none',
      borderRadius: '50%',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
      transition: 'all 0.3s ease',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    profilePicture: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      objectFit: 'cover',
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
      color: '#666',
    },
    // Professional Confirmation Modal Styles
    confirmModal: {
      backgroundColor: 'white',
      borderRadius: '16px',
      padding: '0',
      maxWidth: '480px',
      width: '90%',
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
      border: '1px solid #f3f4f6',
    },
    confirmModalHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '24px 24px 0 24px',
    },
    warningIconContainer: {
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      backgroundColor: '#fef3c7',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '16px',
    },
    confirmModalContent: {
      padding: '24px',
      textAlign: 'center',
    },
    confirmModalTitle: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#111827',
      margin: '0 0 12px 0',
      lineHeight: '1.25',
    },
    confirmModalText: {
      fontSize: '14px',
      color: '#6b7280',
      lineHeight: '1.5',
      margin: '0 0 24px 0',
    },
    confirmModalActions: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'center',
    },
    cancelButton: {
      padding: '10px 20px',
      backgroundColor: '#f9fafb',
      color: '#374151',
      border: '1px solid #d1d5db',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
    clearHistoryButton: {
      padding: '10px 20px',
      backgroundColor: '#dc2626',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
    },
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={styles.noRequests}>Loading exit requests...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      {/* Professional Header matching AdminHome */}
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
            <h1 style={styles.headerTitle}>Exit Request Approval</h1>
            <p style={styles.headerSubtitle}>Review and manage student exit requests</p>
          </div>
        </div>
        
        <div style={styles.headerRight}>
          <div style={styles.headerStats}>
            <div style={styles.statItem}>
              <span>📋</span>
              <span>{exitRequests.length} Total</span>
            </div>
            <div style={styles.statItem}>
              <span>⏳</span>
              <span>{exitRequests.filter(r => r.status === 'pending').length} Pending</span>
            </div>
            <div style={styles.statItem}>
              <span>✅</span>
              <span>{exitRequests.filter(r => r.status === 'fully_approved' || r.status === 'approved').length} Approved</span>
            </div>
            <div 
              style={{
                ...styles.statItem,
                cursor: 'pointer',
                backgroundColor: 'rgba(74, 144, 226, 0.2)',
                border: '1px solid rgba(74, 144, 226, 0.3)',
                transition: 'all 0.2s'
              }}
              onClick={() => setShowFormEditor(true)}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = 'rgba(74, 144, 226, 0.3)';
                e.target.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = 'rgba(74, 144, 226, 0.2)';
                e.target.style.transform = 'translateY(0)';
              }}
              title="Edit Exit Form Configuration"
            >
              <span>⚙️</span>
              <span>Edit Form</span>
            </div>
          </div>
          
          <div style={styles.headerActions}>
            <button 
              style={styles.headerRefreshButton}
              onClick={fetchExitRequests}
              title="Refresh Data"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M1 4V10H7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M23 20V14H17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M20.49 9A9 9 0 0 0 5.64 5.64L1 10M23 14L18.36 18.36A9 9 0 0 1 3.51 15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
            <button 
              style={styles.headerClearButton}
              onClick={() => setShowClearConfirm(true)}
              title="Clear History"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      <div style={styles.container}>
        {exitRequests.length === 0 ? (
          <div style={styles.noRequests}>
            No exit requests found.
          </div>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead style={styles.tableHeader}>
                <tr>
                  <th style={styles.th}>Student</th>
                  <th style={styles.th}>Reason</th>
                  <th style={styles.th}>Date & Time</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {exitRequests.map((request) => (
                  <tr 
                    key={request._id} 
                    style={styles.tableRow}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f8f9fa'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                    onClick={() => handleRequestClick(request)}
                  >
                    <td style={styles.td}>
                      <div style={styles.profileCell}>
                        {request.profilePicture ? (
                          <img 
                            src={request.profilePicture} 
                            alt="Profile" 
                            style={styles.profilePicture}
                          />
                        ) : (
                          <div style={styles.defaultProfilePicture}>
                            👤
                          </div>
                        )}
                        <div style={styles.studentInfo}>
                          <div style={styles.studentName}>
                            {request.firstName} {request.lastName}
                          </div>
                          <div style={styles.studentDetails}>
                            ID: {request.studentID} • {request.studentType}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td style={{...styles.td, ...styles.reasonCell}} title={request.reasonForExit}>
                      {request.reasonForExit}
                    </td>
                    <td style={{...styles.td, ...styles.dateTimeCell}}>
                      <div>{request.date}</div>
                      <div style={{color: '#6c757d', fontSize: '12px'}}>{request.time}</div>
                    </td>
                    <td style={styles.td}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                        <span 
                          style={{
                            ...styles.statusBadge,
                            backgroundColor: getApprovalStatus(request).color
                          }}
                        >
                          {getApprovalStatus(request).icon} {getApprovalStatus(request).text}
                        </span>
                        {/* Show approval details */}
                        <div style={{ fontSize: '11px', color: '#666' }}>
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
                      <div style={styles.actionsCell}>
                        {request.status !== 'declined' && !request.adminApproval?.approved ? (
                          <>
                            <button
                              style={styles.approveButton}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApproval(request._id, 'approved', 'Request approved by admin');
                              }}
                            >
                              Approve
                            </button>
                            <button
                              style={styles.declineButton}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApproval(request._id, 'declined', 'Request declined by admin');
                              }}
                            >
                              Decline
                            </button>
                          </>
                        ) : request.status === 'declined' ? (
                          <div style={{ fontSize: '12px', color: '#f44336' }}>
                            <div><strong>Declined</strong></div>
                            <div>{request.adminApproval?.adminResponse || request.adminResponse}</div>
                            <div>{request.adminApproval?.respondedAt ? new Date(request.adminApproval.respondedAt).toLocaleDateString() : ''}</div>
                          </div>
                        ) : (
                          <div style={{ fontSize: '12px', color: '#4caf50' }}>
                            <div><strong>Admin Approved</strong></div>
                            <div>{request.adminApproval?.adminResponse || 'Approved'}</div>
                            <div>{request.adminApproval?.respondedAt ? new Date(request.adminApproval.respondedAt).toLocaleDateString() : ''}</div>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal for detailed view */}
      {showModal && selectedRequest && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <h2 style={styles.modalTitle}>Exit Request Details</h2>
              <button style={styles.closeButton} onClick={closeModal}>×</button>
            </div>
            
            <div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Student ID:</span>
                <span style={styles.detailValue}>{selectedRequest.studentID}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Student Name:</span>
                <span style={styles.detailValue}>{selectedRequest.firstName} {selectedRequest.lastName}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Student Type:</span>
                <span style={styles.detailValue}>{selectedRequest.studentType}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Reason for Exit:</span>
                <span style={styles.detailValue}>{selectedRequest.reasonForExit}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Date:</span>
                <span style={styles.detailValue}>{selectedRequest.date}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Time:</span>
                <span style={styles.detailValue}>{selectedRequest.time}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Emergency Contact:</span>
                <span style={styles.detailValue}>{selectedRequest.emergencyContact}</span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Guard on Duty:</span>
                <span style={styles.detailValue}>
                  {selectedRequest.guardName || 'Not specified'}
                </span>
              </div>
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Status:</span>
                <span style={styles.detailValue}>
                  <span 
                    style={{
                      ...styles.statusBadge,
                      backgroundColor: getApprovalStatus(selectedRequest).color
                    }}
                  >
                    {getApprovalStatus(selectedRequest).icon} {getApprovalStatus(selectedRequest).text}
                  </span>
                </span>
              </div>
              
              {/* Teacher Approval Details */}
              {selectedRequest.teacherApproval && (
                <>
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Teacher Approval:</span>
                    <span style={styles.detailValue}>
                      <span style={{ 
                        color: selectedRequest.teacherApproval.approved ? '#4caf50' : '#f44336',
                        fontWeight: 'bold'
                      }}>
                        {selectedRequest.teacherApproval.approved ? '✅ Approved' : '❌ Declined'}
                      </span>
                    </span>
                  </div>
                  {selectedRequest.teacherApproval.teacherResponse && (
                    <div style={styles.detailRow}>
                      <span style={styles.detailLabel}>Teacher Response:</span>
                      <span style={styles.detailValue}>{selectedRequest.teacherApproval.teacherResponse}</span>
                    </div>
                  )}
                  {selectedRequest.teacherApproval.respondedAt && (
                    <div style={styles.detailRow}>
                      <span style={styles.detailLabel}>Teacher Responded:</span>
                      <span style={styles.detailValue}>
                        {new Date(selectedRequest.teacherApproval.respondedAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </>
              )}
              
              {/* Admin Approval Details */}
              {selectedRequest.adminApproval && (
                <>
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Admin Approval:</span>
                    <span style={styles.detailValue}>
                      <span style={{ 
                        color: selectedRequest.adminApproval.approved ? '#4caf50' : '#f44336',
                        fontWeight: 'bold'
                      }}>
                        {selectedRequest.adminApproval.approved ? '✅ Approved' : '❌ Declined'}
                      </span>
                    </span>
                  </div>
                  {selectedRequest.adminApproval.adminResponse && (
                    <div style={styles.detailRow}>
                      <span style={styles.detailLabel}>Admin Response:</span>
                      <span style={styles.detailValue}>{selectedRequest.adminApproval.adminResponse}</span>
                    </div>
                  )}
                  {selectedRequest.adminApproval.respondedAt && (
                    <div style={styles.detailRow}>
                      <span style={styles.detailLabel}>Admin Responded:</span>
                      <span style={styles.detailValue}>
                        {new Date(selectedRequest.adminApproval.respondedAt).toLocaleString()}
                      </span>
                    </div>
                  )}
                </>
              )}
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Submitted:</span>
                <span style={styles.detailValue}>
                  {selectedRequest.submittedAt ? new Date(selectedRequest.submittedAt).toLocaleString() : 'N/A'}
                </span>
              </div>
              {selectedRequest.status !== 'pending' && (
                <>
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Admin Response:</span>
                    <span style={styles.detailValue}>{selectedRequest.adminResponse}</span>
                  </div>
                  <div style={styles.detailRow}>
                    <span style={styles.detailLabel}>Responded At:</span>
                    <span style={styles.detailValue}>
                      {selectedRequest.respondedAt ? new Date(selectedRequest.respondedAt).toLocaleString() : 'N/A'}
                    </span>
                  </div>
                </>
              )}
            </div>

            {selectedRequest.status !== 'declined' && !selectedRequest.adminApproval?.approved && (
              <div style={styles.modalActions}>
                <button
                  style={styles.approveButton}
                  onClick={() => handleApproval(selectedRequest._id, 'approved', 'Request approved by admin')}
                >
                  Approve Request
                </button>
                <button
                  style={styles.declineButton}
                  onClick={() => handleApproval(selectedRequest._id, 'declined', 'Request declined by admin')}
                >
                  Decline Request
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Professional Confirmation Modal for Clear History */}
      {showClearConfirm && (
        <div style={styles.modalOverlay} onClick={() => setShowClearConfirm(false)}>
          <div style={styles.confirmModal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.confirmModalHeader}>
              <div style={styles.warningIconContainer}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 9V13M12 17H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <button style={styles.closeButton} onClick={() => setShowClearConfirm(false)}>×</button>
            </div>
            
            <div style={styles.confirmModalContent}>
              <h3 style={styles.confirmModalTitle}>Clear Approval History</h3>
              <p style={styles.confirmModalText}>
                Are you sure you want to clear all approval history? This action will permanently delete all exit request records and cannot be undone.
              </p>
              
              <div style={styles.confirmModalActions}>
                <button
                  style={styles.cancelButton}
                  onClick={() => setShowClearConfirm(false)}
                >
                  Cancel
                </button>
                <button
                  style={styles.clearHistoryButton}
                  onClick={clearApprovalHistory}
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style={{marginRight: '8px'}}>
                    <path d="M3 6H5H21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    <path d="M8 6V4C8 3.46957 8.21071 2.96086 8.58579 2.58579C8.96086 2.21071 9.46957 2 10 2H14C14.5304 2 15.0391 2.21071 15.4142 2.58579C15.7893 2.96086 16 3.46957 16 4V6M19 6V20C19 20.5304 18.7893 21.0391 18.4142 21.4142C18.0391 21.7893 17.5304 22 17 22H7C6.46957 22 5.96086 21.7893 5.58579 21.4142C5.21071 21.0391 5 20.5304 5 20V6H19Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Clear History
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Editor Modal */}
      <FormEditor
        isOpen={showFormEditor}
        onClose={() => setShowFormEditor(false)}
        onSave={handleFormConfigSave}
      />
    </div>
  );
}

export default ApprovalPage;
