import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function Dashboard() {
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false); // Add deleting state
  const [refreshing, setRefreshing] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [studentExitRequests, setStudentExitRequests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [studentsByCourse, setStudentsByCourse] = useState({});
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [showCourseModal, setShowCourseModal] = useState(false);
  const [courseStudents, setCourseStudents] = useState([]);

  // EMERGENCY SECURITY: Immediate access control for admin dashboard
  useEffect(() => {
    const emergencyAccessCheck = () => {
      console.log('🚨 EMERGENCY ACCESS CHECK FOR ADMIN DASHBOARD');
      
      const userType = localStorage.getItem('userType');
      const userData = localStorage.getItem('userData');
      
      console.log('🔍 User Type:', userType);
      console.log('🔍 User Data exists:', !!userData);
      
      // IMMEDIATE BLOCK: If not explicitly admin, redirect immediately
      if (userType !== 'admin') {
        console.error('🚨 BLOCKING NON-ADMIN ACCESS TO DASHBOARD');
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
    fetchDashboardData();
    fetchStudentsByCourse();

    // Set up periodic refresh
    const interval = setInterval(() => {
      fetchDashboardData();
      fetchStudentsByCourse();
    }, 30000); // Refresh every 30 seconds
    
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async (isRefresh = false) => {
    try {
      if (isRefresh) setRefreshing(true);
      const response = await fetch('http://localhost:5000/admin-dashboard');
      const data = await response.json();
      setDashboardData(data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      if (isRefresh) setRefreshing(false);
    }
  };

  const fetchStudentsByCourse = async () => {
    try {
      setLoadingStudents(true);
      const response = await fetch('http://localhost:5000/teachers');
      if (response.ok) {
        const teachers = await response.json();
        
        // Group teachers by course/department based on email and position
        const grouped = teachers.reduce((acc, teacher) => {
          let course = teacher.course || teacher.position;
          
          // If course is not set, determine it from email
          if (!course || course === 'Unknown') {
            if (teacher.email.includes('bsit')) {
              course = 'BSIT';
            } else if (teacher.email.includes('educ')) {
              course = 'EDUC';
            } else if (teacher.email.includes('entrep')) {
              course = 'ENTREP';
            } else if (teacher.email.includes('bshm')) {
              course = 'BSHM';
            } else if (teacher.email.includes('stem')) {
              course = 'STEM';
            } else if (teacher.email.includes('hums')) {
              course = 'HUMSS';
            } else if (teacher.email.includes('tvl')) {
              course = 'TVL';
            } else if (teacher.email.includes('abm')) {
              course = 'ABM';
            } else {
              course = 'Unknown';
            }
          }
          
          if (!acc[course]) {
            acc[course] = [];
          }
          acc[course].push(teacher);
          return acc;
        }, {});
        
        setStudentsByCourse(grouped);
      } else {
        console.error('Failed to fetch teachers');
        setStudentsByCourse({});
      }
    } catch (error) {
      console.error('Error fetching teachers by course:', error);
      setStudentsByCourse({});
    } finally {
      setLoadingStudents(false);
    }
  };


  const handleStudentClick = async (studentID, studentName) => {
    try {
      // Fetch all exit requests for this specific student
      const response = await fetch(`http://localhost:5000/exit-requests/student/${studentID}`);
      if (response.ok) {
        const data = await response.json();
        setStudentExitRequests(data);

        // Also fetch student profile to get profile picture
        const profileResponse = await fetch(`http://localhost:5000/students/profile/${studentID}`);
        let profilePicture = null;
        if (profileResponse.ok) {
          const profileData = await profileResponse.json();
          profilePicture = profileData.profilePicture;
        }

        setSelectedStudent({
          studentID,
          studentName, 
          profilePicture
        });
        setShowStudentModal(true);
      } else {
        console.error('Failed to fetch student exit requests');
      }
    } catch (error) {
      console.error('Error fetching student exit requests:', error);
    }
  };

  const closeStudentModal = () => {
    setShowStudentModal(false);
    setSelectedStudent(null);
    setStudentExitRequests([]);
  };

  const handleCourseClick = async (course, teachers) => {
    setSelectedCourse(course);
    setShowCourseModal(true);
    
    // Fetch students for this course when modal opens
    try {
      const response = await fetch('http://localhost:5000/students');
      if (response.ok) {
        const students = await response.json();
        
        // Debug: Log all students and their courses
        console.log('All students and their courses:');
        students.forEach(student => {
          console.log(`${student.firstName} ${student.lastName}: "${student.course}"`);
        });
        
        // More flexible course matching for both college and highschool
        const courseStudents = students.filter(student => {
          const studentCourse = student.course || '';
          const studentYearLevel = student.yearLevel || '';
          
          // Check if student is in the same course/strand
          const courseMatches = studentCourse.toUpperCase() === course.toUpperCase() ||
                 studentCourse.toUpperCase().includes(course.toUpperCase()) ||
                 course.toUpperCase().includes(studentCourse.toUpperCase());
          
          // For highschool strands, also check if student is in highschool
          const strandMatches = (course === 'STEM' || course === 'HUMSS' || course === 'TVL' || course === 'ABM') &&
                               studentYearLevel === 'Highschool' && courseMatches;
          
          // For college departments, check if student is in college
          const departmentMatches = (course === 'BSIT' || course === 'EDUC' || course === 'ENTREP' || course === 'BSHM') &&
                                   studentYearLevel === 'College' && courseMatches;
          
          const matches = courseMatches || strandMatches || departmentMatches;
          
          console.log(`Checking "${studentCourse}" (${studentYearLevel}) against "${course}": ${matches}`);
          return matches;
        });
        
        console.log(`Found ${courseStudents.length} students for course: ${course}`);
        console.log('Matched Students:', courseStudents.map(s => ({ name: `${s.firstName} ${s.lastName}`, course: s.course })));
        
        setCourseStudents(courseStudents);
      } else {
        setCourseStudents([]);
      }
    } catch (error) {
      console.error('Error fetching students for course:', error);
      setCourseStudents([]);
    }
  };

  const closeCourseModal = () => {
    setShowCourseModal(false);
    setSelectedCourse(null);
    setCourseStudents([]);
  };




  const getStatusColor = (status) => {
    switch (status) {
      case 'approved': return '#4caf50';
      case 'declined': return '#f44336';
      case 'pending': return '#ffa500';
      case 'fully_approved': return '#4caf50';
      case 'admin_approved': return '#2196f3';
      case 'teacher_approved': return '#9c27b0';
      default: return '#666';
    }
  };

  const clearHistoryLogs = async () => {
    if (!window.confirm("Are you sure you want to clear all history logs? This action cannot be undone.")) {
      return;
    }
    try {
      // Send a DELETE request to your backend API endpoint for clearing logs
      const response = await fetch('http://localhost:5000/admin-dashboard', {
        method: 'DELETE',
      });
      if (response.ok) {
        setDashboardData([]);
      } else {
        alert('Failed to clear history logs.');
      }
    } catch (error) {
      alert('An error occurred while clearing history logs.');
      console.error(error);
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'approved': return 'Approved';
      case 'declined': return 'Declined';
      case 'pending': return 'Pending';
      case 'fully_approved': return 'Fully Approved';
      case 'admin_approved': return 'Admin Approved';
      case 'teacher_approved': return 'Teacher Approved';
      default: return 'Unknown';
    }
  };

  const calculateStatistics = (requests) => {
    const total = requests.length;
    const approved = requests.filter(req => req.status === 'approved').length;
    const declined = requests.filter(req => req.status === 'declined').length;
    const pending = requests.filter(req => req.status === 'pending').length;

    return { total, approved, declined, pending };
  };

  const stats = {
    approved: dashboardData.filter(req => req.status === 'approved' || req.status === 'fully_approved').length,
    declined: dashboardData.filter(req => req.status === 'declined').length,
    pending: dashboardData.filter(req => req.status === 'pending' || req.status === 'admin_approved' || req.status === 'teacher_approved').length,
  };

  const filteredData = dashboardData.filter(entry => {
    const studentName = entry.studentName?.toLowerCase() || '';
    const studentID = entry.studentID?.toLowerCase() || '';
    const reason = entry.reason?.toLowerCase() || '';
    const searchLower = searchTerm.toLowerCase();

    return studentName.includes(searchLower) ||
           studentID.includes(searchLower) ||
           reason.includes(searchLower);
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
    tableHeader: {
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
    tableCell: {
      padding: '16px 12px',
      fontSize: '14px',
      color: '#333',
      borderBottom: '1px solid #f1f3f4',
      verticalAlign: 'middle',
    },
    tableProfilePicture: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '2px solid #e9ecef',
    },
    tableDefaultProfilePicture: {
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
    studentName: {
      fontWeight: '600',
      color: '#333',
      fontSize: '14px',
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
      color: '#666',
      fontSize: '18px',
    },
    // Modal styles are mostly unchanged, just copy them over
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
      maxWidth: '800px',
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
    statisticsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '15px',
      marginBottom: '30px',
    },
    statCard: {
      backgroundColor: '#f8f9fa',
      padding: '20px',
      borderRadius: '10px',
      textAlign: 'center',
      border: '2px solid #e9ecef',
    },
    statNumber: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#333',
      marginBottom: '5px',
    },
    statLabel: {
      fontSize: '14px',
      color: '#666',
      textTransform: 'uppercase',
    },
    modalDetailRow: {
      display: 'flex',
      justifyContent: 'space-between',
      marginBottom: '15px',
      padding: '10px 0',
      borderBottom: '1px solid #f0f0f0',
    },
    modalDetailLabel: {
      fontWeight: '600',
      color: '#333',
      minWidth: '150px',
    },
    modalDetailValue: {
      color: '#666',
      textAlign: 'right',
      flex: 1,
    },
    modalProfilePicture: {
      width: '50px',
      height: '50px',
      borderRadius: '50%',
      objectFit: 'cover',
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
    // Student Course Section styles
    courseSection: {
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '25px',
      marginBottom: '30px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0',
    },
    courseSectionTitle: {
      fontSize: '20px',
      fontWeight: 'bold',
      color: '#2c3e50',
      marginBottom: '20px',
      textAlign: 'center',
    },
    courseGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
      gap: '20px',
    },
    courseCard: {
      backgroundColor: '#f8f9fa',
      borderRadius: '10px',
      padding: '20px',
      border: '2px solid #e9ecef',
      transition: 'all 0.3s ease',
      cursor: 'pointer',
    },
    courseCardHover: {
      transform: 'translateY(-5px)',
      boxShadow: '0 8px 16px rgba(0, 0, 0, 0.15)',
      borderColor: '#4a90e2',
    },
    courseHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '15px',
    },
    courseName: {
      fontSize: '18px',
      fontWeight: 'bold',
      color: '#2c3e50',
      textTransform: 'uppercase',
      letterSpacing: '0.5px',
    },
    courseCount: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#4a90e2',
      backgroundColor: 'white',
      borderRadius: '50%',
      width: '40px',
      height: '40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
    },
    courseStudentsList: {
      maxHeight: '200px',
      overflowY: 'auto',
    },
    courseStudentItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '8px 0',
      borderBottom: '1px solid #e9ecef',
    },
    courseStudentItemLast: {
      borderBottom: 'none',
    },
    courseStudentPicture: {
      width: '30px',
      height: '30px',
      borderRadius: '50%',
      objectFit: 'cover',
      border: '1px solid #ddd',
    },
    courseDefaultPicture: {
      width: '30px',
      height: '30px',
      borderRadius: '50%',
      backgroundColor: '#e9ecef',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      color: '#6c757d',
      border: '1px solid #ddd',
    },
    courseStudentInfo: {
      flex: 1,
    },
    courseStudentName: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#333',
      marginBottom: '2px',
    },
    courseStudentDetails: {
      fontSize: '12px',
      color: '#6c757d',
    },
         noStudentsMessage: {
       textAlign: 'center',
       color: '#666',
       fontSize: '14px',
       fontStyle: 'italic',
     },
     // Course Modal styles
     courseModalOverlay: {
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
     courseModal: {
       backgroundColor: 'white',
       borderRadius: '15px',
       padding: '30px',
       maxWidth: '1000px',
       width: '90%',
       maxHeight: '90vh',
       overflowY: 'auto',
       boxShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
     },
     courseModalHeader: {
       display: 'flex',
       justifyContent: 'space-between',
       alignItems: 'center',
       marginBottom: '25px',
       borderBottom: '2px solid #eee',
       paddingBottom: '15px',
     },
     courseModalTitle: {
       fontSize: '24px',
       fontWeight: 'bold',
       color: '#333',
       display: 'flex',
       alignItems: 'center',
       gap: '15px',
     },
     courseModalCloseButton: {
       background: 'none',
       border: 'none',
       fontSize: '24px',
       cursor: 'pointer',
       color: '#666',
     },
     courseStudentsGrid: {
       display: 'grid',
       gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
       gap: '20px',
     },
     courseStudentCard: {
       backgroundColor: '#f8f9fa',
       borderRadius: '12px',
       padding: '20px',
       border: '2px solid #e9ecef',
       transition: 'all 0.3s ease',
       cursor: 'pointer',
     },
     courseStudentCardHover: {
       transform: 'translateY(-3px)',
       boxShadow: '0 6px 12px rgba(0, 0, 0, 0.1)',
       borderColor: '#4a90e2',
     },
     courseStudentCardHeader: {
       display: 'flex',
       alignItems: 'center',
       gap: '15px',
       marginBottom: '15px',
     },
     courseStudentCardPicture: {
       width: '50px',
       height: '50px',
       borderRadius: '50%',
       objectFit: 'cover',
       border: '2px solid #4a90e2',
     },
     courseStudentCardDefaultPicture: {
       width: '50px',
       height: '50px',
       borderRadius: '50%',
       backgroundColor: '#e9ecef',
       display: 'flex',
       alignItems: 'center',
       justifyContent: 'center',
       fontSize: '20px',
       color: '#6c757d',
       border: '2px solid #4a90e2',
     },
     courseStudentCardInfo: {
       flex: 1,
     },
     courseStudentCardName: {
       fontSize: '16px',
       fontWeight: 'bold',
       color: '#333',
       marginBottom: '5px',
     },
     courseStudentCardDetails: {
       fontSize: '14px',
       color: '#666',
       marginBottom: '5px',
     },
           courseStudentCardStats: {
        display: 'flex',
        gap: '8px',
        marginTop: '10px',
        flexWrap: 'wrap',
      },
      courseStudentStat: {
        backgroundColor: 'white',
        padding: '8px 10px',
        borderRadius: '8px',
        fontSize: '11px',
        fontWeight: '600',
        textAlign: 'center',
        border: '1px solid #e9ecef',
        minWidth: '50px',
        flex: '1 1 auto',
      },
     courseStudentStatApproved: {
       backgroundColor: '#d4edda',
       color: '#155724',
       borderColor: '#c3e6cb',
     },
     courseStudentStatDeclined: {
       backgroundColor: '#f8d7da',
       color: '#721c24',
       borderColor: '#f5c6cb',
     },
     courseStudentStatPending: {
       backgroundColor: '#fff3cd',
       color: '#856404',
       borderColor: '#ffeaa7',
     },
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={{...styles.container, textAlign: 'center'}}>Loading...</div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <button 
            style={{...styles.headerRefreshButton, padding: '8px'}}
            onClick={() => navigate('/admin')}
            onMouseEnter={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.2)'}
            onMouseLeave={(e) => e.target.style.backgroundColor = 'rgba(255,255,255,0.1)'}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div>
            <h1 style={styles.headerTitle}>Exit Request History</h1>
            <p style={styles.headerSubtitle}>Review all processed student exit requests</p>
          </div>
        </div>

        <div style={styles.headerRight}>
          <div style={styles.headerStats}>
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
            onClick={() => fetchDashboardData(true)}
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
                 {/* Teachers by Course/Strand Section */}
         <div style={styles.courseSection}>
           <h2 style={styles.courseSectionTitle}>👨‍🏫 Teachers by Course/Strand</h2>
           {loadingStudents ? (
             <div style={{ textAlign: 'center', padding: '20px', color: '#666' }}>
               Loading teachers by course...
             </div>
           ) : (
             <div style={styles.courseGrid}>
               {Object.entries(studentsByCourse).map(([course, teachers]) => (
                                  <div 
                    key={course}
                    style={styles.courseCard}
                    onClick={() => handleCourseClick(course, teachers)}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-5px)';
                      e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.15)';
                      e.currentTarget.style.borderColor = '#4a90e2';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                      e.currentTarget.style.borderColor = '#e9ecef';
                    }}
                    title={`Click to view ${course} students`}
                  >
                   <div style={styles.courseHeader}>
                     <span style={styles.courseName}>{course}</span>
                     <div style={styles.courseCount}>{teachers.length}</div>
                   </div>
                   <div style={styles.courseStudentsList}>
                     {teachers.length > 0 ? (
                       teachers.map((teacher, index) => (
                         <div 
                           key={teacher._id} 
                           style={{
                             ...styles.courseStudentItem,
                             ...(index === teachers.length - 1 ? styles.courseStudentItemLast : {})
                           }}
                         >
                           {teacher.profilePicture ? (
                             <img 
                               src={teacher.profilePicture} 
                               alt="Profile" 
                               style={styles.courseStudentPicture}
                             />
                           ) : (
                             <div style={styles.courseDefaultPicture}>👤</div>
                           )}
                           <div style={styles.courseStudentInfo}>
                             <div style={styles.courseStudentName}>
                               {teacher.firstName} {teacher.lastName}
                             </div>
                             <div style={styles.courseStudentDetails}>
                               {teacher.email}
                             </div>
                           </div>
                         </div>
                       ))
                     ) : (
                       <div style={styles.noStudentsMessage}>
                         No teachers in this course
                       </div>
                     )}
                   </div>
                 </div>
               ))}
             </div>
           )}
         </div>

        <div style={styles.searchContainer}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <input
              type="text"
              placeholder="Search by student name, ID, or reason..."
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
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px',
                  borderRadius: '6px',
                  color: '#666',
                  fontSize: '16px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'background-color 0.2s, color 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#e0e0e0';
                  e.target.style.color = '#333';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                  e.target.style.color = '#666';
                }}
                title="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>
        <button
          onClick={clearHistoryLogs}
          style={{ padding: '10px 15px', background: '#f44336', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer', marginBottom: '20px' }}
        >
          Clear History Logs
        </button>

        {filteredData.length === 0 ? (
          <div style={styles.noData}>
            {dashboardData.length === 0
              ? 'No processed exit requests found.'
              : `No requests found matching "${searchTerm}".`
            }
          </div>
        ) : (
          <div style={styles.tableContainer}>
            <table style={styles.table}>
              <thead>
                <tr style={styles.tableHeaderRow}>
                  <th style={styles.tableHeader}>Student</th>
                  <th style={styles.tableHeader}>ID</th>
                  <th style={styles.tableHeader}>Reason</th>
                  <th style={styles.tableHeader}>Date</th>
                  <th style={styles.tableHeader}>Time</th>
                  <th style={styles.tableHeader}>Guard</th>
                  <th style={styles.tableHeader}>Processed</th>
                  <th style={styles.tableHeader}>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.map((entry) => (
                  <tr
                    key={entry._id}
                    style={styles.tableRow}
                    onClick={() => handleStudentClick(entry.studentID, entry.studentName)}
                    title="Click to view student's full history"
                    onMouseEnter={(e) => {
                      e.currentTarget.style.backgroundColor = '#f8f9fa';
                      e.currentTarget.style.cursor = 'pointer';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.backgroundColor = 'white';
                    }}
                  >
                    <td style={styles.tableCell}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        {entry.profilePicture ? (
                          <img src={entry.profilePicture} alt="Profile" style={styles.tableProfilePicture} />
                        ) : (
                          <div style={styles.tableDefaultProfilePicture}>👤</div>
                        )}
                        <span style={styles.studentName}>{entry.studentName}</span>
                      </div>
                    </td>
                    <td style={styles.tableCell}>{entry.studentID}</td>
                    <td style={styles.tableCell}>{entry.reason}</td>
                    <td style={styles.tableCell}>{entry.date}</td>
                    <td style={styles.tableCell}>{entry.time}</td>
                    <td style={styles.tableCell}>{entry.guardName || 'N/A'}</td>
                    <td style={styles.tableCell}>
                      {entry.processedAt ? new Date(entry.processedAt).toLocaleString() : 'N/A'}
                    </td>
                    <td style={styles.tableCell}>
                      <span style={{...styles.statusBadge, backgroundColor: getStatusColor(entry.status) }}>
                        {getStatusText(entry.status)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Course Students Modal */}
      {showCourseModal && selectedCourse && (
        <div style={styles.courseModalOverlay} onClick={closeCourseModal}>
          <div style={styles.courseModal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.courseModalHeader}>
              <h2 style={styles.courseModalTitle}>
                📚 {selectedCourse} Students
                <span style={{ fontSize: '16px', color: '#666', fontWeight: 'normal' }}>
                  ({courseStudents.length} students)
                </span>
              </h2>
              <button style={styles.courseModalCloseButton} onClick={closeCourseModal}>×</button>
            </div>

            <div style={styles.courseStudentsGrid}>
              {courseStudents.map((student) => (
                <div 
                  key={student._id}
                  style={styles.courseStudentCard}
                  onClick={() => handleStudentClick(student.studentID, `${student.firstName} ${student.lastName}`)}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)';
                    e.currentTarget.style.boxShadow = '0 6px 12px rgba(0, 0, 0, 0.1)';
                    e.currentTarget.style.borderColor = '#4a90e2';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                    e.currentTarget.style.borderColor = '#e9ecef';
                  }}
                  title="Click to view student's exit request history"
                >
                  <div style={styles.courseStudentCardHeader}>
                    {student.profilePicture ? (
                      <img 
                        src={student.profilePicture} 
                        alt="Profile" 
                        style={styles.courseStudentCardPicture}
                      />
                    ) : (
                      <div style={styles.courseStudentCardDefaultPicture}>👤</div>
                    )}
                    <div style={styles.courseStudentCardInfo}>
                      <div style={styles.courseStudentCardName}>
                        {student.firstName} {student.lastName}
                      </div>
                      <div style={styles.courseStudentCardDetails}>
                        ID: {student.studentID} • {student.specificYear || student.yearLevel}
                      </div>
                      <div style={styles.courseStudentCardDetails}>
                        {student.email}
                      </div>
                    </div>
                  </div>
                  
                  {/* Placeholder for student stats - will be populated when clicked */}

                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Student Detail Modal */}
      {showStudentModal && selectedStudent && (
        <div style={styles.modalOverlay} onClick={closeStudentModal}>
          <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                {selectedStudent.profilePicture ? (
                  <img src={selectedStudent.profilePicture} alt="Profile" style={styles.modalProfilePicture} />
                ) : (
                  <div style={styles.modalDefaultProfilePicture}>👤</div>
                )}
                <h2 style={styles.modalTitle}>{selectedStudent.studentName} - History</h2>
              </div>
              <button style={styles.closeButton} onClick={closeStudentModal}>×</button>
            </div>

            <div style={styles.statisticsGrid}>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{studentExitRequests.length}</div>
                <div style={styles.statLabel}>Total</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{studentExitRequests.filter(r => r.status === 'approved').length}</div>
                <div style={styles.statLabel}>Approved</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{studentExitRequests.filter(r => r.status === 'declined').length}</div>
                <div style={styles.statLabel}>Declined</div>
              </div>
              <div style={styles.statCard}>
                <div style={styles.statNumber}>{studentExitRequests.filter(r => r.status === 'pending').length}</div>
                <div style={styles.statLabel}>Pending</div>
              </div>
            </div>

            <h3 style={{ marginBottom: '20px', color: '#333' }}>Request Details:</h3>
            {studentExitRequests.map((request, index) => (
              <div key={request._id || index} style={{ marginBottom: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <div style={styles.modalDetailRow}>
                  <span style={styles.modalDetailLabel}>Request #{index + 1}:</span>
                  <span style={styles.modalDetailValue}>
                    <span style={{...styles.statusBadge, backgroundColor: getStatusColor(request.status) }}>
                      {getStatusText(request.status)}
                    </span>
                  </span>
                </div>
                <div style={styles.modalDetailRow}>
                  <span style={styles.modalDetailLabel}>Reason:</span>
                  <span style={styles.modalDetailValue}>{request.reasonForExit}</span>
                </div>
                <div style={styles.modalDetailRow}>
                  <span style={styles.modalDetailLabel}>Date & Time:</span>
                  <span style={styles.modalDetailValue}>
                    {request.date} at {request.time}
                  </span>
                </div>
                <div style={styles.modalDetailRow}>
                  <span style={styles.modalDetailLabel}>Guard:</span>
                  <span style={styles.modalDetailValue}>{request.guardName || 'N/A'}</span>
                </div>
                {request.status !== 'pending' && (
                  <div style={styles.modalDetailRow}>
                    <span style={styles.modalDetailLabel}>Admin Response:</span>
                    <span style={styles.modalDetailValue}>{request.adminResponse}</span>
                  </div>
                )}
                <div style={styles.modalDetailRow}>
                  <span style={styles.modalDetailLabel}>Submitted:</span>
                  <span style={styles.modalDetailValue}>
                    {request.submittedAt ? new Date(request.submittedAt).toLocaleString() : 'N/A'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}



    </div>
  );
}


export default Dashboard;