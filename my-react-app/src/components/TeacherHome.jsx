import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

function TeacherHome() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  const teacherData = JSON.parse(localStorage.getItem('userData') || '{}');

  useEffect(() => {
    fetchStudents();
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch('http://localhost:5000/students');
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
    } catch (error) {
      console.error('Error fetching students:', error);
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/login');
  };

  const styles = {
    header: {
      backgroundColor: '#2c3e50',
      color: 'white',
      padding: '20px 40px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
      width: '100vw',
      position: 'fixed',
      top: 0,
      left: 0,
      zIndex: 100,
    },
    headerLeft: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'flex-start',
    },
    headerTitle: {
      fontSize: 'var(--font-size-2xl)',
      fontWeight: 'var(--font-weight-bold)',
      margin: 0,
      color: 'white',
    },
    headerSubtitle: {
      fontSize: 'var(--font-size-sm)',
      fontWeight: 'var(--font-weight-regular)',
      opacity: 0.8,
      margin: '5px 0 0 0',
      color: 'white',
    },
    headerRight: {
      display: 'flex',
      alignItems: 'center',
      gap: '15px',
    },
    time: {
      fontSize: 'var(--font-size-base)',
      fontWeight: 'var(--font-weight-regular)',
      marginRight: '10px',
    },
    logoutButton: {
      padding: '10px 15px',
      background: '#f44336',
      color: 'white',
      border: 'none',
      borderRadius: '5px',
      cursor: 'pointer',
      fontSize: 'var(--font-size-base)',
      fontWeight: 'var(--font-weight-bold)',
      transition: 'background 0.2s',
    },
    root: {
      backgroundImage: 'url("/src/assets/images/bg.png")',
      backgroundSize: 'cover',
      backgroundPosition: 'center',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      textAlign: 'center',
      position: 'relative',
      paddingTop: '100px', // To avoid content under header
    },
    container: {
      backgroundColor: 'rgba(255, 255, 255, 0)',
      padding: '40px 10px',
      borderRadius: '15px',
      width: '100%',
      maxWidth: '900px',
      marginTop: '40px',
      boxSizing: 'border-box',
    },
    title: {
      fontSize: 'var(--font-size-2xl)',
      fontWeight: 'var(--font-weight-semibold)',
      marginBottom: '20px',
    },
    buttonContainer: {
      display: 'flex',
      justifyContent: 'center',
      flexWrap: 'wrap',
      gap: '18px',
      marginTop: '20px',
    },
    buttonWrapper: {
      textAlign: 'center',
      backgroundColor: '#f0f0f0',
      borderRadius: '10px',
      padding: '16px',
      boxShadow: '0 4px 8px rgba(0, 0, 0, 0.2)',
      width: '140px',
      minWidth: '120px',
      maxWidth: '180px',
      height: '150px',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      flex: '1 1 140px',
      transition: 'transform 0.2s, box-shadow 0.2s',
      boxShadow: '0 4px 16px rgba(44,62,80,0.08)',
    },
    button: {
      padding: '8px 0',
      fontSize: 'var(--font-size-sm)',
      fontWeight: 'var(--font-weight-semibold)',
      cursor: 'pointer',
      background: 'linear-gradient(90deg, #6dd5ed 0%, #2193b0 100%)',
      color: '#fff',
      border: 'none',
      borderRadius: '5px',
      width: '100%',
      textAlign: 'center',
      marginTop: '10px',
      transition: 'background 0.2s, transform 0.2s',
    },
    logo: {
      marginBottom: '8px',
      height: '64px',   // Increased from 50px to 64px
      width: '64px',    // Increased from auto to 64px
      objectFit: 'contain',
      display: 'block',
      marginLeft: 'auto',
      marginRight: 'auto',
    },
    profileSection: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '15px',
      marginBottom: '30px',
      padding: '20px',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: '10px',
      flexWrap: 'wrap',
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
      fontSize: '40px',
      color: '#666',
    },
    welcomeText: {
      textAlign: 'left',
    },
    welcomeTitle: {
      fontSize: 'var(--font-size-xl)',
      fontWeight: 'var(--font-weight-semibold)',
      marginBottom: '5px',
      color: '#333',
    },
    welcomeSubtitle: {
      fontSize: 'var(--font-size-sm)',
      fontWeight: 'var(--font-weight-regular)',
      color: '#666',
      margin: 0,
    },
    overlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(120deg, rgba(44,62,80,0.7), rgba(52,152,219,0.3))',
      zIndex: 0,
    },
    glassCard: {
      margin: 'auto',
      marginTop: '120px',
      background: 'rgba(255,255,255,0.18)',
      borderRadius: '24px',
      boxShadow: '0 8px 32px 0 rgba(31,38,135,0.37)',
      backdropFilter: 'blur(8px)',
      WebkitBackdropFilter: 'blur(8px)',
      border: '1px solid rgba(255,255,255,0.18)',
      padding: '48px 32px',
      maxWidth: '800px',
      width: '90vw',
      zIndex: 1,
    },
    studentsPreview: {
      marginTop: '30px',
      padding: '20px',
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: '15px',
      border: '1px solid rgba(255,255,255,0.18)',
    },
    studentsTitle: {
      fontSize: 'var(--font-size-lg)',
      fontWeight: 'var(--font-weight-semibold)',
      marginBottom: '15px',
      color: '#333',
    },
    studentsList: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
      gap: '15px',
    },
    studentCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      padding: '15px',
      borderRadius: '10px',
      border: '1px solid rgba(255,255,255,0.2)',
      backdropFilter: 'blur(4px)',
      WebkitBackdropFilter: 'blur(4px)',
    },
    studentName: {
      fontWeight: 'var(--font-weight-semibold)',
      marginBottom: '5px',
      color: '#333',
      fontSize: 'var(--font-size-sm)',
    },
    studentInfo: {
      fontSize: 'var(--font-size-xs)',
      color: '#666',
      marginBottom: '3px',
    },
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={styles.overlay}></div>
        <div style={styles.glassCard}>
          <div>Loading students...</div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.root}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <span style={styles.headerTitle}>SEMS Teacher Portal</span>
          <span style={styles.headerSubtitle}>Consolatrix College of Toledo City, Inc.</span>
        </div>
        <div style={styles.headerRight}>
          <span style={styles.time}>{currentTime.toLocaleString()}</span>
          <button style={styles.logoutButton} onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
      <style>
        {`
          .teacher-button-wrapper:hover {
            transform: translateY(-4px) scale(1.04);
            box-shadow: 0 8px 24px rgba(44,62,80,0.15);
          }
          .teacher-button-wrapper button:hover {
            background: linear-gradient(90deg, #2193b0 0%, #6dd5ed 100%);
            color: #fff;
          }
        `}
      </style>
      {/* Overlay and Glass Card */}
      <div style={styles.overlay}></div>
      <div style={styles.glassCard}>
        <h1 style={styles.title}>Smart Exit Monitoring System</h1>
        <div style={styles.profileSection}>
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
          <div style={styles.welcomeText}>
            <p style={styles.welcomeTitle}>Welcome, {teacherData?.firstName || 'Teacher'}!</p>
            <p style={styles.welcomeSubtitle}>
              Department: {teacherData?.department || 'N/A'} | Position: {teacherData?.position || 'N/A'}
            </p>
          </div>
        </div>
        <div style={styles.buttonContainer}>
          <div className="teacher-button-wrapper" style={styles.buttonWrapper}>
            <img src="/src/assets/images/dashboard-logo.png" alt="My Dashboard" style={styles.logo} />
            <button
              style={styles.button}
              onClick={() => navigate('/teacher-dashboard')}
            >
              My Dashboard
            </button>
          </div>
          <div className="teacher-button-wrapper" style={styles.buttonWrapper}>
            <img src="/src/assets/images/approval-logo.png" alt="Approval Page" style={styles.logo} />
            <button
              style={styles.button}
              onClick={() => navigate('/teacher-approval')}
            >
              Approval Page
            </button>
          </div>
          <div className="teacher-button-wrapper" style={styles.buttonWrapper}>
            <img src="/src/assets/images/students-logo.png" alt="My Students" style={styles.logo} />
            <button
              style={styles.button}
              onClick={() => navigate('/teacher-students')}
            >
              My Students
            </button>
          </div>
          <div className="teacher-button-wrapper" style={styles.buttonWrapper}>
            <img src="/src/assets/images/approval-logo.png" alt="Profile" style={styles.logo} />
            <button
              style={styles.button}
              onClick={() => navigate('/teacher-profile')}
            >
              Profile
            </button>
          </div>
        </div>

        {/* Students Preview Section */}
        <div style={styles.studentsPreview}>
          <h3 style={styles.studentsTitle}>Your Students ({students.length})</h3>
          {students.length > 0 ? (
            <div style={styles.studentsList}>
              {students.slice(0, 6).map((student) => (
                <div key={student._id} style={styles.studentCard}>
                  <div style={styles.studentName}>
                    {student.firstName} {student.lastName}
                  </div>
                  <div style={styles.studentInfo}>
                    Course: {student.course || 'N/A'}
                  </div>
                  <div style={styles.studentInfo}>
                    Year Level: {student.specificYear || 'N/A'}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: '#666', fontSize: 'var(--font-size-sm)' }}>
              No students assigned to your department yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default TeacherHome;
