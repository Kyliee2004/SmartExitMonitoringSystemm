import React, { useState, useEffect } from 'react';

function FormEditor({ isOpen, onClose, onSave }) {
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

  const [tempConfig, setTempConfig] = useState(formConfig);

  useEffect(() => {
    // Load form configuration from localStorage or use defaults
    const savedConfig = localStorage.getItem('exitFormConfig');
    if (savedConfig) {
      const config = JSON.parse(savedConfig);
      setFormConfig(config);
      setTempConfig(config);
    }
  }, []);

  const handleSave = () => {
    // Save to localStorage
    localStorage.setItem('exitFormConfig', JSON.stringify(tempConfig));
    setFormConfig(tempConfig);
    if (onSave) {
      onSave(tempConfig);
    }
    onClose();
  };

  const handleCancel = () => {
    setTempConfig(formConfig); // Reset to original
    onClose();
  };

  const addReason = () => {
    setTempConfig({
      ...tempConfig,
      reasonsForExit: [...tempConfig.reasonsForExit, 'New Reason']
    });
  };

  const removeReason = (index) => {
    const newReasons = tempConfig.reasonsForExit.filter((_, i) => i !== index);
    setTempConfig({
      ...tempConfig,
      reasonsForExit: newReasons
    });
  };

  const updateReason = (index, value) => {
    const newReasons = [...tempConfig.reasonsForExit];
    newReasons[index] = value;
    setTempConfig({
      ...tempConfig,
      reasonsForExit: newReasons
    });
  };

  const addGuard = () => {
    setTempConfig({
      ...tempConfig,
      guardNames: [...tempConfig.guardNames, 'New Guard']
    });
  };

  const removeGuard = (index) => {
    const newGuards = tempConfig.guardNames.filter((_, i) => i !== index);
    setTempConfig({
      ...tempConfig,
      guardNames: newGuards
    });
  };

  const updateGuard = (index, value) => {
    const newGuards = [...tempConfig.guardNames];
    newGuards[index] = value;
    setTempConfig({
      ...tempConfig,
      guardNames: newGuards
    });
  };

  const addGuideline = () => {
    setTempConfig({
      ...tempConfig,
      guidelines: [...tempConfig.guidelines, 'New guideline']
    });
  };

  const removeGuideline = (index) => {
    const newGuidelines = tempConfig.guidelines.filter((_, i) => i !== index);
    setTempConfig({
      ...tempConfig,
      guidelines: newGuidelines
    });
  };

  const updateGuideline = (index, value) => {
    const newGuidelines = [...tempConfig.guidelines];
    newGuidelines[index] = value;
    setTempConfig({
      ...tempConfig,
      guidelines: newGuidelines
    });
  };

  const styles = {
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(255, 255, 255, 0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
    },
    modal: {
      backgroundColor: 'white',
      borderRadius: '15px',
      padding: '0',
      maxWidth: '800px',
      width: '90%',
      maxHeight: '90vh',
      overflowY: 'auto',
      boxShadow: '0 10px 30px rgba(0, 0, 0, 0.77)',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '25px 30px',
      borderBottom: '2px solid #eee',
      backgroundColor: '#f8f9fa',
      borderRadius: '15px 15px 0 0',
    },
    modalTitle: {
      fontSize: '24px',
      fontWeight: 'bold',
      color: '#333',
      margin: 0,
    },
    closeButton: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#666',
      padding: '5px',
    },
    modalContent: {
      padding: '30px',
    },
    section: {
      marginBottom: '35px',
    },
    sectionTitle: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#333',
      marginBottom: '15px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },
    itemContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: '10px',
    },
    itemRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '10px',
      backgroundColor: '#f8f9fa',
      borderRadius: '8px',
      border: '1px solid #e9ecef',
    },
    input: {
      flex: 1,
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '6px',
      fontSize: '14px',
      color: 'black',
      backgroundColor: 'white',
    },
    addButton: {
      padding: '8px 16px',
      backgroundColor: '#4a90e2',
      color: 'white',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: '500',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
    },
    removeButton: {
      padding: '6px 10px',
      backgroundColor: '#f44336',
      color: 'white',
      border: 'none',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '12px',
    },
    modalActions: {
      display: 'flex',
      gap: '15px',
      justifyContent: 'flex-end',
      padding: '25px 30px',
      borderTop: '2px solid #eee',
      backgroundColor: '#f8f9fa',
      borderRadius: '0 0 15px 15px',
    },
    saveButton: {
      padding: '12px 24px',
      backgroundColor: '#4caf50',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
    },
    cancelButton: {
      padding: '12px 24px',
      backgroundColor: '#6c757d',
      color: 'white',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
    },
    textarea: {
      flex: 1,
      padding: '8px 12px',
      border: '1px solid #ddd',
      borderRadius: '6px',
      fontSize: '14px',
      minHeight: '60px',
      resize: 'vertical',
      color: 'black',
      backgroundColor: 'white',
    },
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Force placeholder text color to be visible on white background */}
      <style>
        {`
          .exit-form-modal input::placeholder,
          .exit-form-modal textarea::placeholder {
            color: #6c757d !important;
            opacity: 1 !important;
          }
        `}
      </style>

      <div style={styles.modalOverlay} onClick={handleCancel}>
        <div style={styles.modal} className="exit-form-modal" onClick={(e) => e.stopPropagation()}>
          <div style={styles.modalHeader}>
            <h2 style={styles.modalTitle}>📝 Edit Exit Form Configuration</h2>
            <button style={styles.closeButton} onClick={handleCancel}>×</button>
          </div>
          
          <div style={styles.modalContent}>
            {/* Reasons for Exit Section */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                🔍 Reasons for Exit
              </h3>
              <div style={styles.itemContainer}>
                {tempConfig.reasonsForExit.map((reason, index) => (
                  <div key={index} style={styles.itemRow}>
                    <input
                      type="text"
                      value={reason}
                      onChange={(e) => updateReason(index, e.target.value)}
                      style={styles.input}
                      placeholder="Enter reason for exit"
                    />
                    {tempConfig.reasonsForExit.length > 1 && (
                      <button
                        onClick={() => removeReason(index)}
                        style={styles.removeButton}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={addReason} style={styles.addButton}>
                  + Add Reason
                </button>
              </div>
            </div>

            {/* Guard Names Section */}
            <div style={styles.section}>
              <h3 style={styles.sectionTitle}>
                👮 Guard Names
              </h3>
              <div style={styles.itemContainer}>
                {tempConfig.guardNames.map((guard, index) => (
                  <div key={index} style={styles.itemRow}>
                    <input
                      type="text"
                      value={guard}
                      onChange={(e) => updateGuard(index, e.target.value)}
                      style={styles.input}
                      placeholder="Enter guard name"
                    />
                    {tempConfig.guardNames.length > 1 && (
                      <button
                        onClick={() => removeGuard(index)}
                        style={styles.removeButton}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={addGuard} style={styles.addButton}>
                  + Add Guard
                </button>
              </div>
            </div>
          </div>

          <div style={styles.modalActions}>
            <button onClick={handleCancel} style={styles.cancelButton}>
              Cancel
            </button>
            <button onClick={handleSave} style={styles.saveButton}>
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

export default FormEditor;
