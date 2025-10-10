import React, { useState, useEffect } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function ExitForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    studentID: '',
    studentType: '',
    firstName: '',
    lastName: '',
    course: '',
    yearLevel: '',
    reasonForExit: '',
    manualReason: '',
    date: new Date().toISOString().split('T')[0], // Format: YYYY-MM-DD
    time: new Date().toTimeString().slice(0, 5), // Format: HH:MM
    emergencyContact: '',
    guardName: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formConfig, setFormConfig] = useState({
    reasonsForExit: [
      'Personal Emergency',
      'Medical Appointment',
      'Family Matter',
      'Academic Purpose',
      'Other'
    ],
    guardNames: [
      'Vianrey Canete',
      'Reche Ponteras',
      'Fernando Paceno Jr.'
    ],
    guidelines: [
      'Fill out all required fields marked with *',
      'Ensure the guard name is accurate for verification',
      'Your request will be reviewed by administrators',
      'You will receive notification once your request is processed'
    ]
  });

  useEffect(() => {
    const savedConfig = localStorage.getItem('exitFormConfig');
    if (savedConfig) {
      setFormConfig(JSON.parse(savedConfig));
    }
  }, []);

  useEffect(() => {
    // Get student info from localStorage (from login)
    const userData = localStorage.getItem('userData');
    if (userData) {
      const student = JSON.parse(userData);
      setFormData({
        ...formData,
        studentID: student.studentID || '',
        studentType: student.course || '',
        firstName: student.firstName || '',
        lastName: student.lastName || '',
        course: student.course || '',
        yearLevel: student.specificYear || '',
        emergencyContact: student.contactNumber || ''
      });
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Determine the final reason (either selected or manual)
    const finalReason = formData.reasonForExit === 'Other' ? formData.manualReason : formData.reasonForExit;

    try {
      const response = await fetch(`${API_URL}/exit-requests`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          reasonForExit: finalReason,
          status: 'pending',
          submittedAt: new Date().toISOString()
        }),
      });

      if (response.ok) {
        alert('Exit request submitted successfully! Please wait for admin approval.');
        navigate('/student-home');
      } else {
        alert('Failed to submit exit request. Please try again.');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('Error submitting form. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    localStorage.removeItem('userData');
    navigate('/student-login');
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
      maxWidth: '1200px',
      margin: '0 auto',
    },
    formContainer: {
      backgroundColor: 'white',
      padding: '40px',
      borderRadius: '12px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      border: '1px solid #e0e0e0',
    },
    title: {
      fontSize: '28px',
      fontWeight: 'bold',
      textAlign: 'center',
      marginBottom: '30px',
      color: '#333',
    },
    form: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gridTemplateRows: 'auto auto auto auto',
      gap: '25px',
      maxHeight: 'fit-content',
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
      fontSize: '16px',
      fontWeight: '600',
      color: '#333',
    },
    required: {
      color: '#f44336',
    },
    input: {
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid #ddd',
      fontSize: '16px',
      transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
      backgroundColor: '#ffffff',
      color: '#333333',
    },
    select: {
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid #ddd',
      fontSize: '16px',
      backgroundColor: '#ffffff',
      color: '#333333',
      transition: 'border-color 0.3s ease, box-shadow 0.3s ease',
    },
    readOnlyInput: {
      padding: '12px',
      borderRadius: '8px',
      border: '1px solid #ddd',
      fontSize: '16px',
      backgroundColor: '#f8f9fa',
      color: '#666',
    },
    submitButton: {
      padding: '15px 30px',
      fontSize: '18px',
      fontWeight: '600',
      backgroundColor: '#4a90e2',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'background-color 0.3s ease, transform 0.2s ease',
      marginTop: '20px',
    },
    submitButtonDisabled: {
      backgroundColor: '#ccc',
      cursor: 'not-allowed',
      transform: 'none',
    },
    infoNote: {
      backgroundColor: '#e3f2fd',
      border: '1px solid #bbdefb',
      borderRadius: '8px',
      padding: '15px',
      marginBottom: '30px',
      color: '#1565c0',
      fontSize: '14px',
      lineHeight: '1.6',
    },
  };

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
            <h1 style={styles.headerTitle}>Student Exit Form</h1>
            <p style={styles.headerSubtitle}>Submit your exit request for approval</p>
          </div>
        </div>

        <div style={styles.headerRight}>

        </div>
      </div>

      <div style={styles.container}>
        <div style={styles.infoNote}>
          <strong>📋 Exit Request Guidelines:</strong><br />
          {formConfig.guidelines.map((line, index) => (
            <React.Fragment key={index}>
              • {line}<br />
            </React.Fragment>
          ))}
        </div>

        <div style={styles.formContainer}>
          <h1 style={styles.title}>Student Exit Request Form</h1>
          <form onSubmit={handleSubmit} style={styles.form}>
            {/* Row 1 */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Student ID</label>
              <input
                type="text"
                style={styles.readOnlyInput}
                value={formData.studentID}
                readOnly
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Student Type</label>
              <input
                type="text"
                style={styles.readOnlyInput}
                value={formData.studentType}
                readOnly
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>First Name</label>
              <input
                type="text"
                style={styles.readOnlyInput}
                value={formData.firstName}
                readOnly
              />
            </div>

            {/* Row 2 */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Last Name</label>
              <input
                type="text"
                style={styles.readOnlyInput}
                value={formData.lastName}
                readOnly
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Date <span style={styles.required}>*</span>
              </label>
              <input
                type="date"
                style={styles.input}
                value={formData.date}
                onChange={(e) => setFormData({...formData, date: e.target.value})}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#ddd';
                  e.target.style.boxShadow = 'none';
                }}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Time <span style={styles.required}>*</span>
              </label>
              <input
                type="time"
                style={styles.input}
                value={formData.time}
                onChange={(e) => setFormData({...formData, time: e.target.value})}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#ddd';
                  e.target.style.boxShadow = 'none';
                }}
                required
              />
            </div>

            {/* Row 3 */}
            <div style={styles.formGroup}>
              <label style={styles.label}>
                Reason for Exit <span style={styles.required}>*</span>
              </label>
              <select
                style={styles.select}
                value={formData.reasonForExit}
                onChange={(e) => {
                  setFormData({...formData, reasonForExit: e.target.value});
                  if (e.target.value !== 'Other') {
                    setFormData(prev => ({...prev, manualReason: ''}));
                  }
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#ddd';
                  e.target.style.boxShadow = 'none';
                }}
                required
              >
                <option value="">Select reason</option>
                {formConfig.reasonsForExit.map((reason) => (
                  <option key={reason} value={reason}>{reason}</option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Emergency Contact <span style={styles.required}>*</span>
              </label>
              <input
                type="tel"
                style={styles.input}
                placeholder="+63 XXX XXX XXXX"
                value={formData.emergencyContact}
                onChange={(e) => setFormData({...formData, emergencyContact: e.target.value})}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#ddd';
                  e.target.style.boxShadow = 'none';
                }}
                required
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>
                Guard on Duty <span style={styles.required}>*</span>
              </label>
              <select
                style={styles.select}
                value={formData.guardName}
                onChange={(e) => setFormData({...formData, guardName: e.target.value})}
                onFocus={(e) => {
                  e.target.style.borderColor = '#2c3e50';
                  e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = '#ddd';
                  e.target.style.boxShadow = 'none';
                }}
                required
              >
                <option value="">Select guard on duty</option>
                {formConfig.guardNames.map((guard) => (
                  <option key={guard} value={guard}>{guard}</option>
                ))}
              </select>
            </div>

            {/* Row 4 - Other Reason (if selected) and Submit Button */}
            {formData.reasonForExit === 'Other' ? (
              <>
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Specify Reason <span style={styles.required}>*</span>
                  </label>
                  <input
                    type="text"
                    style={styles.input}
                    placeholder="Please specify your reason for exit..."
                    value={formData.manualReason}
                    onChange={(e) => setFormData({...formData, manualReason: e.target.value})}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#2c3e50';
                      e.target.style.boxShadow = '0 0 0 3px rgba(44, 62, 80, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#ddd';
                      e.target.style.boxShadow = 'none';
                    }}
                    required
                  />
                </div>
                <div style={styles.formGroup}></div> {/* Empty space */}
                <div style={styles.formGroup}></div> {/* Empty space */}
              </>
            ) : (
              <>
                <div style={styles.formGroup}></div> {/* Empty space */}
                <div style={styles.formGroup}></div> {/* Empty space */}
                <div style={styles.formGroup}></div> {/* Empty space */}
              </>
            )}

            {/* Submit Button - Always spans full width */}
            <div style={styles.formGroupFull}>
              <button
                type="submit"
                style={{
                  ...styles.submitButton,
                  ...(isSubmitting ? styles.submitButtonDisabled : {})
                }}
                disabled={isSubmitting}
                onMouseEnter={(e) => {
                  if (!isSubmitting) {
                    e.target.style.backgroundColor = '#357abd';
                    e.target.style.transform = 'translateY(-2px)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isSubmitting) {
                    e.target.style.backgroundColor = '#4a90e2';
                    e.target.style.transform = 'translateY(0)';
                  }
                }}
              >
                {isSubmitting ? (
                  <>
                    <span>⏳ Submitting...</span>
                  </>
                ) : (
                  <>
                    <span>📤 Submit Request</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ExitForm;