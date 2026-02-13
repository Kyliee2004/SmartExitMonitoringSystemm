import React, { useEffect, useState } from 'react';
import API_URL from '../config';
import { useNavigate } from 'react-router-dom';

function TeacherProfile() {
  const navigate = useNavigate();
  const [teacherData, setTeacherData] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);

  useEffect(() => {
    fetchTeacherProfile();
  }, []);

  const fetchTeacherProfile = async () => {
    try {
      const userDataStr = localStorage.getItem('userData');
      if (!userDataStr) {
        alert('Please login first');
        navigate('/login');
        return;
      }
      const userData = JSON.parse(userDataStr);
      const teacherID = userData.teacherID;
      if (!teacherID) {
        alert('Teacher ID not found. Please login again.');
        navigate('/login');
        return;
      }

      const response = await fetch(`${API_URL}/teachers/profile/${teacherID}`);
      if (response.ok) {
        const data = await response.json();
        setTeacherData(data);
        setEditForm({
          firstName: data.firstName || '',
          middleName: data.middleName || '',
          lastName: data.lastName || '',
          department: data.department || '',
          position: data.position || '',
          contactNumber: data.contactNumber || '',
          email: data.email || '',
          address: data.address || '',
          username: data.username || '',
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        if (data.profilePicture) setImagePreview(data.profilePicture);
      } else {
        const errText = await response.text();
        alert(`Failed to fetch profile. ${response.status}: ${errText}`);
      }
    } catch (err) {
      console.error('Error loading teacher profile:', err);
      alert('Error loading profile. See console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = () => {
    setIsEditing(true);
    setMessage({ text: '', type: '' });
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (!teacherData) return;
    setEditForm({
      firstName: teacherData.firstName || '',
      middleName: teacherData.middleName || '',
      lastName: teacherData.lastName || '',
      department: teacherData.department || '',
      position: teacherData.position || '',
      contactNumber: teacherData.contactNumber || '',
      email: teacherData.email || '',
      address: teacherData.address || '',
      username: teacherData.username || '',
      currentPassword: '',
      newPassword: '',
      confirmPassword: ''
    });
    setMessage({ text: '', type: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // validate password change
    if (editForm.newPassword || editForm.confirmPassword) {
      if (!editForm.currentPassword) {
        setMessage({ text: 'Current password is required to change password', type: 'error' });
        return;
      }
      if (editForm.newPassword !== editForm.confirmPassword) {
        setMessage({ text: 'New passwords do not match', type: 'error' });
        return;
      }
      if (editForm.newPassword.length < 6) {
        setMessage({ text: 'New password must be at least 6 characters long', type: 'error' });
        return;
      }
    }

    try {
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      const teacherID = userData.teacherID;
      const updateData = { ...editForm };

      // transform for backend: when changing password, backend expects currentPassword/newPassword
      if (!editForm.newPassword) {
        delete updateData.currentPassword;
        delete updateData.newPassword;
        delete updateData.confirmPassword;
      }

      const resp = await fetch(`${API_URL}/teachers/profile/${teacherID}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updateData)
      });
      if (resp.ok) {
        const updated = await resp.json();
        setTeacherData(updated);
        setIsEditing(false);
        setMessage({ 
          text: 'Teacher account updated successfully!', 
          type: 'success' 
        });

        // clear password fields
        setEditForm(prev => ({
          ...prev,
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        }));

        // update localStorage for other pages (e.g., TeacherHome)
        const newUserData = { ...(userData || {}), ...updated };
        localStorage.setItem('userData', JSON.stringify(newUserData));
      } else {
        const err = await resp.text();
        setMessage({ 
          text: err || 'Failed to update profile', 
          type: 'error' 
        });
      }
    } catch (err) {
      console.error('Error updating teacher profile:', err);
      setMessage({ 
        text: 'Error updating profile. Please try again.', 
        type: 'error' 
      });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onload = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleImageUpload = async () => {
    if (!selectedImage) {
      alert('Please select an image first');
      return;
    }
    try {
      const userData = JSON.parse(localStorage.getItem('userData') || '{}');
      const teacherID = userData.teacherID;
      const formData = new FormData();
      formData.append('profilePicture', selectedImage);
      const resp = await fetch(`${API_URL}/teachers/profile/${teacherID}/upload-picture`, {
        method: 'POST',
        body: formData
      });
      if (resp.ok) {
        const result = await resp.json();
        setImagePreview(result.profilePicture);
        setSelectedImage(null);
        alert('Profile picture updated successfully!');
        setTeacherData(prev => ({ ...(prev || {}), profilePicture: result.profilePicture }));
        const userDataNow = JSON.parse(localStorage.getItem('userData') || '{}');
        localStorage.setItem('userData', JSON.stringify({ ...userDataNow, profilePicture: result.profilePicture }));
        await fetchTeacherProfile();
      } else {
        const err = await resp.text();
        alert(err || 'Failed to upload profile picture');
      }
    } catch (err) {
      console.error('Error uploading image:', err);
      alert('Error uploading profile picture. Please try again.');
    }
  };

  const styles = {
    root: { backgroundColor: '#f5f7fa', minHeight: '100vh' },
    header: { backgroundColor: '#2c3e50', color: 'white', padding: '20px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.1)' },
    headerLeft: { display: 'flex', alignItems: 'center', gap: '20px' },
    headerTitle: { fontSize: '24px', fontWeight: 'bold', margin: 0 },
    headerSubtitle: { fontSize: '14px', opacity: 0.8, margin: '5px 0 0 0' },
    headerBackBtn: { backgroundColor: 'rgba(255,255,255,0.1)', border: 'none', color: 'white', cursor: 'pointer', padding: '8px', borderRadius: '6px' },
    container: { padding: '30px 40px', maxWidth: '1400px', margin: '0 auto' },
    mainContent: { display: 'grid', gridTemplateColumns: '1fr 350px', gap: '30px', alignItems: 'start' },
    profileSection: { backgroundColor: 'white', padding: '25px', borderRadius: '12px', marginBottom: '25px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', border: '1px solid #e0e0e0' },
    sectionTitle: { fontSize: '20px', fontWeight: '600', color: '#333', marginBottom: '20px', borderBottom: '2px solid #4a90e2', paddingBottom: '10px' },
    form: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' },
    formGroup: { display: 'flex', flexDirection: 'column', gap: '8px' },
    formGroupFull: { gridColumn: '1 / -1' },
    label: { fontSize: '14px', fontWeight: '600', color: '#333' },
    input: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', backgroundColor: '#ffffff', color: '#333333' },
    readOnlyInput: { padding: '12px', borderRadius: '8px', border: '1px solid #ddd', fontSize: '14px', backgroundColor: '#f8f9fa', color: '#666' },
    buttonRow: { gridColumn: '1 / -1', display: 'flex', gap: '15px', justifyContent: 'center', marginTop: '20px' },
    primaryBtn: { padding: '12px 24px', backgroundColor: '#4a90e2', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' },
    successBtn: { padding: '12px 24px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' },
    neutralBtn: { padding: '12px 24px', backgroundColor: '#666', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '16px', fontWeight: '600' },
    message: { gridColumn: '1 / -1', padding: '15px', borderRadius: '8px', textAlign: 'center', fontWeight: '600', marginTop: '15px' },
    successMessage: { 
      backgroundColor: '#d4edda', 
      color: '#155724', 
      border: '1px solid #c3e6cb',
      padding: '12px 20px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px',
      margin: '20px 0',
      fontSize: '14px'
    },
    errorMessage: { 
      backgroundColor: '#f8d7da', 
      color: '#721c24', 
      border: '1px solid #f5c6cb',
      padding: '12px 20px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '10px',
      margin: '20px 0',
      fontSize: '14px'
    },
    profilePictureSection: { backgroundColor: 'white', padding: '25px', borderRadius: '12px', textAlign: 'center', position: 'sticky', top: '20px', boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)', border: '1px solid #e0e0e0' },
    profilePicture: { width: '200px', height: '200px', borderRadius: '50%', objectFit: 'cover', border: '4px solid #4a90e2', marginBottom: '20px', backgroundColor: '#f0f0f0' },
    defaultProfilePicture: { width: '200px', height: '200px', borderRadius: '50%', backgroundColor: '#f0f0f0', border: '4px solid #4a90e2', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '60px', color: '#ccc', margin: '0 auto 20px auto' },
    hiddenFile: { display: 'none' },
    uploadButton: { padding: '10px 20px', backgroundColor: '#4a90e2', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', marginBottom: '10px', width: '100%' },
    saveImageButton: { padding: '10px 20px', backgroundColor: '#4caf50', color: 'white', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', fontWeight: '600', width: '100%' },
    note: { marginTop: '20px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '8px', fontSize: '14px', color: '#1565c0', lineHeight: '1.6', textAlign: 'center', border: '1px solid #bbdefb' }
  };

  if (loading) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={{ textAlign: 'center', color: '#666', fontSize: '18px', padding: '40px' }}>
            Loading profile...
          </div>
        </div>
      </div>
    );
  }

  if (!teacherData) {
    return (
      <div style={styles.root}>
        <div style={styles.container}>
          <div style={{ textAlign: 'center', color: '#666', fontSize: '18px', padding: '40px' }}>
            Profile not found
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
            style={styles.headerBackBtn}
            onClick={() => navigate('/teacher-home')}
            title="Back to Teacher Home"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 12H5M12 19L5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <div>
            <h1 style={styles.headerTitle}>Teacher Profile</h1>
            <p style={styles.headerSubtitle}>Manage your personal information and settings</p>
          </div>
        </div>
      </div>

      <div style={styles.container}>
        {!isEditing ? (
          <div style={styles.mainContent}>
            <div>
              <div style={styles.profileSection}>
                <h2 style={styles.sectionTitle}>Personal Information</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  <InfoRow label="Teacher ID" value={teacherData.teacherID} />
                  <InfoRow label="Full Name" value={`${teacherData.firstName} ${teacherData.middleName || ''} ${teacherData.lastName}`.trim()} />
                  <InfoRow label="Department" value={teacherData.department} />
                  <InfoRow label="Position" value={teacherData.position} />
                  <InfoRow label="Contact Number" value={teacherData.contactNumber} />
                  <InfoRow label="Email" value={teacherData.email} />
                  <InfoRow label="Address" value={teacherData.address || 'Not specified'} />
                  <InfoRow label="Username" value={teacherData.username} />
                </div>
              </div>

              <div style={{ textAlign: 'center' }}>
                <button style={styles.primaryBtn} onClick={handleEdit}>Edit Profile</button>
                {message.text && message.type === 'success' && (
                  <div style={styles.successMessage}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#155724" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {message.text}
                  </div>
                )}
              </div>
            </div>

            <div style={styles.profilePictureSection}>
              <h3 style={styles.sectionTitle}>Profile Picture</h3>
              {imagePreview ? (
                <img src={imagePreview} alt="Profile" style={styles.profilePicture} />
              ) : (
                <div style={styles.defaultProfilePicture}>👨‍🏫</div>
              )}
              <div>
                <input id="imageInput" type="file" accept="image/*" style={styles.hiddenFile} onChange={handleImageChange} />
                <label htmlFor="imageInput" style={styles.uploadButton}>Choose Image</label>
                {selectedImage && (
                  <button style={styles.saveImageButton} onClick={handleImageUpload}>Save Picture</button>
                )}
              </div>
              <div style={styles.note}>
                <p><strong>📸 Profile Picture Guidelines:</strong></p>
                <p>- Clear, recent photo. No masks/sunglasses/heavy filters.</p>
                <p>- Plain or simple background recommended.</p>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Teacher ID</label>
              <input type="text" style={styles.readOnlyInput} value={teacherData.teacherID} readOnly />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>First Name</label>
              <input type="text" style={styles.input} value={editForm.firstName} onChange={(e)=>setEditForm({...editForm, firstName:e.target.value})} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Middle Name</label>
              <input type="text" style={styles.input} value={editForm.middleName} onChange={(e)=>setEditForm({...editForm, middleName:e.target.value})} />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Last Name</label>
              <input type="text" style={styles.input} value={editForm.lastName} onChange={(e)=>setEditForm({...editForm, lastName:e.target.value})} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Department</label>
              <input type="text" style={styles.readOnlyInput} value={editForm.department} readOnly disabled />
              <small style={{color:'#6c757d'}}>Note: Department cannot be changed</small>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Position</label>
              <input type="text" style={styles.readOnlyInput} value={editForm.position} readOnly disabled />
              <small style={{color:'#6c757d'}}>Note: Position cannot be changed</small>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Contact Number</label>
              <input type="text" style={styles.input} value={editForm.contactNumber} onChange={(e)=>setEditForm({...editForm, contactNumber:e.target.value})} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email</label>
              <input type="email" style={styles.input} value={editForm.email} onChange={(e)=>setEditForm({...editForm, email:e.target.value})} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Address</label>
              <input type="text" style={styles.input} value={editForm.address} onChange={(e)=>setEditForm({...editForm, address:e.target.value})} required />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Username</label>
              <input type="text" style={styles.input} value={editForm.username} onChange={(e)=>setEditForm({...editForm, username:e.target.value})} required />
            </div>

            <div style={styles.formGroupFull}>
              <h3 style={{ marginBottom: '15px', color: '#333' }}>Change Password (Optional)</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px' }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Current Password</label>
                  <input type="password" style={styles.input} value={editForm.currentPassword} onChange={(e)=>setEditForm({...editForm, currentPassword:e.target.value})} placeholder="Enter current password" />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>New Password</label>
                  <input type="password" style={styles.input} value={editForm.newPassword} onChange={(e)=>setEditForm({...editForm, newPassword:e.target.value})} placeholder="Enter new password" />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Confirm Password</label>
                  <input type="password" style={styles.input} value={editForm.confirmPassword} onChange={(e)=>setEditForm({...editForm, confirmPassword:e.target.value})} placeholder="Confirm new password" />
                </div>
              </div>
            </div>

            <div style={styles.buttonRow}>
              <button type="submit" style={styles.successBtn}>Save Changes</button>
              <button type="button" style={styles.neutralBtn} onClick={handleCancel}>Cancel</button>
            </div>

            {message.text && (
              <div style={message.type === 'error' ? styles.errorMessage : styles.successMessage}>
                {message.type === 'error' ? (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 9V11M12 15H12.01M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#721c24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {message.text}
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M9 12L11 14L15 10M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" stroke="#155724" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    {message.text}
                  </>
                )}
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f0f0f0' }}>
      <span style={{ fontWeight: 600, color: '#333', minWidth: '150px' }}>{label}:</span>
      <span style={{ color: '#333', flex: 1, textAlign: 'right' }}>{value}</span>
    </div>
  );
}

export default TeacherProfile;
