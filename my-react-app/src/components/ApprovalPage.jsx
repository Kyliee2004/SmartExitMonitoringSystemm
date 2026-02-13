import React, { useState, useEffect, useRef } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';
import FormEditor from './FormEditor';
import { FaCheck, FaTimes, FaTrash, FaUserGraduate, FaChalkboardTeacher, FaUserTie, FaClipboardCheck, FaHistory, FaFilter, FaDownload } from 'react-icons/fa';

// Common decline reasons
const DECLINE_REASONS = [
  { id: 'insufficient_info', label: 'Insufficient Information' },
  { id: 'invalid_reason', label: 'Invalid Reason for Exit' },
  { id: 'missing_docs', label: 'Missing Required Documents' },
  { id: 'not_eligible', label: 'Not Eligible at This Time' },
  { id: 'other', label: 'Other (Specify Below)' }
];

function ApprovalPage() {
  const navigate = useNavigate();
  const [exitRequests, setExitRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [selectedRequests, setSelectedRequests] = useState(new Set());
  const [showModal, setShowModal] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showFormEditor, setShowFormEditor] = useState(false);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [filters, setFilters] = useState({
    status: 'all',
    dateFrom: '',
    dateTo: '',
    search: ''
  });
  const [adminResponse, setAdminResponse] = useState('');
  const [selectedDeclineReason, setSelectedDeclineReason] = useState('');
  const [customDeclineReason, setCustomDeclineReason] = useState('');
  const [showDeclineForm, setShowDeclineForm] = useState(false);
  const declineFormRef = useRef(null);

  // Check admin access with better loading state
  useEffect(() => {
    const checkAdminAccess = async () => {
      console.log('� Checking admin access...');
      setLoading(true);
      
      // Small delay to ensure localStorage is properly set
      await new Promise(resolve => setTimeout(resolve, 100));
      
      const userType = localStorage.getItem('userType');
      const userData = localStorage.getItem('userData');
      
      console.log('🔍 Current user type:', userType);
      
      if (userType !== 'admin') {
        console.warn('⚠️ Unauthorized access detected. User type:', userType);
        
        // Show feedback to user
        alert(`You need to be logged in as an admin to access this page.\n\nYou are currently logged in as: ${userType || 'Guest'}\n\nRedirecting to login...`);
        
        // Use React Router for navigation
        navigate('/login');
        return;
      }
      
      console.log('✅ Admin access verified');
      setLoading(false);
    };
    
    checkAdminAccess();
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
      const response = await fetch(`${API_URL}/exit-requests?t=${timestamp}`, {
        method: 'GET',
        // Removed credentials: 'include' as it requires specific CORS headers
        headers: {
          'Content-Type': 'application/json',
          // Only include token if it exists to prevent errors
          ...(localStorage.getItem('token') && { 'Authorization': `Bearer ${localStorage.getItem('token')}` })
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log('🔄 FETCHED exit requests:', data);
      
      setExitRequests(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (error) {
      console.error('❌ Error fetching exit requests:', error);
      alert(`Failed to load exit requests: ${error.message}. Please check your connection and try again.`);
      setLoading(false);
      setExitRequests([]); // Ensure we have an empty array on error
    }
  };

  const handleApproval = async (requestId, status, responseText = '') => {
    try {
      const response = await fetch(`${API_URL}/exit-requests/${requestId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ 
          status: status === 'approved' ? 'admin_approved' : 'declined',
          adminResponse: responseText,
          declineReason: status === 'declined' ? selectedDeclineReason : undefined,
          customDeclineReason: status === 'declined' && selectedDeclineReason === 'other' ? customDeclineReason : undefined
        }),
      });

      if (response.ok) {
        const updatedRequest = await response.json();
        
        // Add to admin dashboard only if fully approved or declined
        if (updatedRequest.status === 'fully_approved' || updatedRequest.status === 'declined') {
          await addToAdminDashboard(requestId, updatedRequest.status, responseText);
        }
        
        // Refresh the list and clear selections
        await fetchExitRequests();
        setSelectedRequests(prev => {
          const newSet = new Set(prev);
          newSet.delete(requestId);
          if (newSet.size === 0) setShowBulkActions(false);
          return newSet;
        });
        
        // Show success notification
        const successMessage = status === 'declined' 
          ? 'Exit request has been declined. This action is final.'
          : updatedRequest.status === 'fully_approved'
            ? 'Exit request fully approved! Both admin and teacher have approved.'
            : 'Admin approval recorded! Waiting for teacher approval.';
            
        alert(successMessage);
        
        // Close modals and reset form
        setShowModal(false);
        setShowDeclineForm(false);
        setSelectedRequest(null);
        setAdminResponse('');
        setSelectedDeclineReason('');
        setCustomDeclineReason('');
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update request status');
      }
    } catch (error) {
      console.error('Error updating request:', error);
      alert(`Error: ${error.message || 'Failed to update request status'}`);
    }
  };

  const addToAdminDashboard = async (requestId, status, adminResponse) => {
    try {
      // Find the request details
      const request = exitRequests.find(req => req._id === requestId);
      if (!request) return;

      // Add to dashboard (you can modify this endpoint as needed)
      const dashboardResponse = await fetch(`${API_URL}/admin-dashboard`, {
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
      
      const response = await fetch(`${API_URL}/exit-requests/clear-history`, {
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

  // Filter and sort requests based on current filters
  const filteredRequests = exitRequests.filter(request => {
    // Status filter
    if (filters.status !== 'all' && request.status !== filters.status) {
      return false;
    }
    
    // Date range filter
    if (filters.dateFrom && new Date(request.date) < new Date(filters.dateFrom)) {
      return false;
    }
    if (filters.dateTo && new Date(request.date) > new Date(filters.dateTo + 'T23:59:59')) {
      return false;
    }
    
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const studentName = `${request.firstName} ${request.lastName}`.toLowerCase();
      const teacherName = request.teacherName ? request.teacherName.toLowerCase() : '';
      const reason = request.reasonForExit ? request.reasonForExit.toLowerCase() : '';
      
      if (!studentName.includes(searchLower) && 
          !teacherName.includes(searchLower) && 
          !reason.includes(searchLower) &&
          !request.studentID?.toLowerCase().includes(searchLower)) {
        return false;
      }
    }
    
    return true;
  }).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  // Toggle request selection for bulk actions
  const toggleRequestSelection = (requestId) => {
    setSelectedRequests(prev => {
      const newSet = new Set(prev);
      if (newSet.has(requestId)) {
        newSet.delete(requestId);
      } else {
        newSet.add(requestId);
      }
      setShowBulkActions(newSet.size > 0);
      return newSet;
    });
  };

  // Toggle select all requests
  const toggleSelectAll = () => {
    if (selectedRequests.size === filteredRequests.length) {
      setSelectedRequests(new Set());
      setShowBulkActions(false);
    } else {
      setSelectedRequests(new Set(filteredRequests.map(req => req._id)));
      setShowBulkActions(true);
    }
  };

  // Handle bulk approval/decline
  const handleBulkAction = async (action) => {
    if (selectedRequests.size === 0) return;
    
    if (action === 'decline') {
      setShowDeclineForm(true);
      return;
    }
    
    const confirmed = window.confirm(
      `Are you sure you want to ${action === 'approve' ? 'approve' : 'decline'} ${selectedRequests.size} selected request(s)?`
    );
    
    if (confirmed) {
      const promises = Array.from(selectedRequests).map(requestId => 
        handleApproval(requestId, action)
      );
      
      try {
        await Promise.all(promises);
        setSelectedRequests(new Set());
        setShowBulkActions(false);
      } catch (error) {
        console.error('Error processing bulk action:', error);
      }
    }
  };

  // Handle export to CSV
  const handleExportCSV = () => {
    const headers = [
      'Student ID', 'Student Name', 'Grade', 'Section', 'Exit Date', 'Exit Time',
      'Reason', 'Status', 'Admin Response', 'Teacher Response', 'Submitted At'
    ];
    
    const csvContent = [
      headers.join(','),
      ...filteredRequests.map(request => {
        const adminResponse = request.adminApproval?.response || '';
        const teacherResponse = request.teacherApproval?.response || '';
        const status = getStatusDisplayText(request.status);
        
        return [
          `"${request.studentID || ''}"`,
          `"${request.firstName} ${request.lastName}"`,
          `"${request.grade || ''}"`,
          `"${request.section || ''}"`,
          `"${request.date || ''}"`,
          `"${request.time || ''}"`,
          `"${request.reasonForExit || ''}"`,
          `"${status}"`,
          `"${adminResponse.replace(/"/g, '""')}"`,
          `"${teacherResponse.replace(/"/g, '""')}"`,
          `"${new Date(request.createdAt).toLocaleString()}"`
        ].join(',');
      })
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `exit-requests-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Get status display text with icons
  const getStatusDisplayText = (status) => {
    const statusData = getApprovalStatus({ status, adminApproval: {}, teacherApproval: {} });
    return (
      <span style={{ color: statusData.color, display: 'flex', alignItems: 'center', gap: '5px' }}>
        {statusData.icon} {statusData.text}
      </span>
    );
  };

  const getApprovalStatus = (request) => {
    const adminApproved = request.adminApproval?.approved || false;
    const teacherApproved = request.teacherApproval?.approved || false;
    const isDeclined = request.status === 'declined';
    const declinedByAdmin = isDeclined && request.adminApproval && !request.adminApproval.approved;
    
    if (isDeclined) {
      return { 
        text: declinedByAdmin ? 'Declined by Admin' : 'Declined', 
        color: '#f44336', 
        icon: '❌',
        tooltip: declinedByAdmin ? 'This request was declined by an admin and cannot be modified' : 'This request was declined'
      };
    }
    
    if (adminApproved && teacherApproved) {
      return { 
        text: 'Fully Approved', 
        color: '#4caf50', 
        icon: '✅',
        tooltip: 'Approved by both admin and teacher'
      };
    } else if (adminApproved) {
      return { 
        text: 'Admin Approved', 
        color: '#2196f3', 
        icon: '👨‍💼',
        tooltip: 'Waiting for teacher approval'
      };
    } else if (teacherApproved) {
      return { 
        text: 'Teacher Approved', 
        color: '#9c27b0', 
        icon: '👨‍🏫',
        tooltip: 'Waiting for admin approval'
      };
    } else {
      return { 
        text: 'Pending Review', 
        color: '#ffa500', 
        icon: '⏳',
        tooltip: 'Waiting for admin review'
      };
    }
  };

  // Responsive styles
  const isMobile = window.innerWidth <= 768; // Check if mobile view
  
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
      padding: isMobile ? '12px 15px' : '20px 40px',
      display: 'flex',
      flexDirection: isMobile ? 'column' : 'row',
      flexWrap: 'wrap',
      gap: isMobile ? '12px' : '20px',
      justifyContent: 'space-between',
      alignItems: isMobile ? 'stretch' : 'center',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      position: 'relative',
      width: '100%',
      boxSizing: 'border-box',
    },
    headerLeft: {
      display: 'flex',
      alignItems: 'center',
      gap: isMobile ? '12px' : '20px',
      flex: isMobile ? '1 1 100%' : '0 1 auto',
      minWidth: 0, // Allows text truncation
    },
    modalTitle: {
      fontSize: isMobile ? '18px' : '20px',
      fontWeight: 'bold',
      marginBottom: isMobile ? '15px' : '20px',
      color: '#2c3e50',
      lineHeight: '1.3',
    },
    headerSubtitle: {
      fontSize: '14px',
      opacity: 0.8,
      margin: '5px 0 0 0',
    },
    headerRight: {
      display: 'flex',
      flexDirection: isMobile ? 'row' : 'row',
      flexWrap: 'wrap',
      alignItems: 'center',
      gap: isMobile ? '8px' : '15px',
      width: isMobile ? '100%' : 'auto',
      justifyContent: isMobile ? 'space-between' : 'flex-end',
    },
    headerStats: {
      display: 'flex',
      gap: isMobile ? '6px' : '12px',
      flexWrap: 'wrap',
      width: isMobile ? '100%' : 'auto',
      overflowX: 'auto',
      paddingBottom: isMobile ? '4px' : '0',
      WebkitOverflowScrolling: 'touch',
      msOverflowStyle: 'none',  // Hide scrollbar in IE/Edge
      scrollbarWidth: 'none',   // Hide scrollbar in Firefox
    },
    // Hide scrollbar in Chrome/Safari
    'headerStats::-webkit-scrollbar': {
      display: 'none',
    },
    statItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      padding: '4px 8px',
      backgroundColor: 'rgba(255,255,255,0.1)',
      borderRadius: '12px',
      whiteSpace: 'nowrap',
      fontSize: isMobile ? '12px' : '14px',
      flexShrink: 0, // Prevents items from shrinking
    },
    container: {
      padding: isMobile ? '10px' : '20px',
      maxWidth: '1400px',
      margin: '0 auto',
      overflowX: 'auto', // Allow horizontal scrolling on small screens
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
      marginTop: '20px',
      backgroundColor: 'white',
      borderRadius: '8px',
      overflow: 'hidden',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      minWidth: isMobile ? '600px' : '100%', // Ensure table is scrollable on mobile
    },
    tableHeader: {
      backgroundColor: '#f8f9fa',
      borderBottom: '2px solid #e9ecef',
    },
    th: {
      backgroundColor: '#2c3e50',
      color: 'white',
      padding: isMobile ? '10px 8px' : '12px',
      textAlign: 'left',
      fontSize: isMobile ? '12px' : '14px',
      fontWeight: '600',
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
      padding: isMobile ? '10px 8px' : '12px',
      borderBottom: '1px solid #e0e0e0',
      verticalAlign: 'middle',
      fontSize: isMobile ? '12px' : '14px',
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
    actionButton: {
      padding: isMobile ? '10px 12px' : '8px 15px',
      borderRadius: '6px',
      border: 'none',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      fontWeight: '600',
      transition: 'all 0.2s',
      fontSize: isMobile ? '12px' : '14px',
      minWidth: isMobile ? 'auto' : '120px',
      flex: isMobile ? '1 1 auto' : '0 0 auto',
      whiteSpace: 'nowrap',
      minHeight: '36px',
    },
    actionButtonIcon: {
      flexShrink: 0,
    },
    bulkActionBar: {
      backgroundColor: '#e3f2fd',
      padding: '12px 20px',
      margin: '0 0 20px 0',
      borderRadius: '8px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      border: '1px solid #bbdefb',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    bulkActionInfo: {
      fontWeight: '500',
      color: '#0d47a1',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    bulkActionButtons: {
      display: 'flex',
      gap: '10px'
    },
    bulkActionButton: {
      padding: '8px 16px',
      borderRadius: '6px',
      border: 'none',
      color: 'white',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '14px',
      transition: 'all 0.2s',
      ':hover': {
        opacity: 0.9,
        transform: 'translateY(-1px)'
      }
    },
    filtersContainer: {
      backgroundColor: 'white',
      padding: '15px 20px',
      borderRadius: '8px',
      marginBottom: '20px',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '15px',
      alignItems: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
    },
    filterGroup: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    filterLabel: {
      fontSize: '14px',
      color: '#555',
      whiteSpace: 'nowrap'
    },
    filterSelect: {
      padding: '8px 12px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      backgroundColor: 'white',
      fontSize: '14px',
      minWidth: '150px'
    },
    filterInput: {
      padding: '8px 12px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      fontSize: '14px',
      width: '140px'
    },
    searchContainer: {
      position: 'relative',
      flex: '1',
      maxWidth: '300px',
      marginLeft: 'auto'
    },
    searchInput: {
      width: '100%',
      padding: '8px 12px 8px 35px',
      borderRadius: '6px',
      border: '1px solid #ddd',
      fontSize: '14px',
      ':focus': {
        outline: 'none',
        borderColor: '#4a90e2',
        boxShadow: '0 0 0 2px rgba(74, 144, 226, 0.2)'
      }
    },
    searchIcon: {
      position: 'absolute',
      left: '10px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#777'
    },
    exportButton: {
      padding: '8px 16px',
      borderRadius: '6px',
      border: '1px solid #4caf50',
      backgroundColor: '#e8f5e9',
      color: '#2e7d32',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '14px',
      transition: 'all 0.2s',
      ':hover': {
        backgroundColor: '#c8e6c9'
      }
    },
    clearFiltersButton: {
      padding: '8px 16px',
      borderRadius: '6px',
      border: '1px solid #9e9e9e',
      backgroundColor: '#f5f5f5',
      color: '#424242',
      fontWeight: '500',
      cursor: 'pointer',
      fontSize: '14px',
      transition: 'all 0.2s',
      ':hover': {
        backgroundColor: '#e0e0e0'
      }
    },
    detailGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '20px',
      marginBottom: '20px'
    },
    detailItem: {
      marginBottom: '15px'
    },
    detailValue: {
      marginTop: '5px',
      padding: '10px',
      backgroundColor: '#f9f9f9',
      borderRadius: '6px',
      borderLeft: '3px solid #4a90e2',
      display: 'flex',
      alignItems: 'center'
    },
    reasonBox: {
      padding: '12px',
      backgroundColor: '#f5f5f5',
      borderRadius: '6px',
      borderLeft: '3px solid #ff9800',
      whiteSpace: 'pre-line',
      lineHeight: '1.5'
    },
    declineReasons: {
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
      margin: '15px 0'
    },
    reasonLabel: {
      display: 'flex',
      alignItems: 'center',
      padding: '10px',
      borderRadius: '6px',
      border: '1px solid #e0e0e0',
      cursor: 'pointer',
      transition: 'all 0.2s',
      ':hover': {
        backgroundColor: '#f5f5f5',
        borderColor: '#bdbdbd'
      }
    },
  };

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        backgroundColor: '#f5f5f5',
        color: '#333',
        fontFamily: 'Arial, sans-serif'
      }}>
        <div style={{
          width: '50px',
          height: '50px',
          border: '5px solid #f3f3f3',
          borderTop: '5px solid #3498db',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }}></div>
        <h2>Verifying Admin Access...</h2>
        <p>Please wait while we check your permissions.</p>
        <style>{
          `@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`
        }</style>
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
