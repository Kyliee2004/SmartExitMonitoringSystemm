import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Welcome from './components/Welcome';
import Login from './components/Login'; // Import the Login component
import AdminHome from './components/AdminHome'; // Import AdminHome
import StudentsList from './components/StudentsList';
import CreateStudentAccount from './components/CreateStudentAccount';
import CreateTeacherAccount from './components/CreateTeacherAccount';
import TeachersList from './components/TeachersList';
import TeacherHome from './components/TeacherHome';
import TeacherDashboard from './components/TeacherDashboard';
import TeacherStudents from './components/TeacherStudents';
import TeacherApprovalPage from './components/TeacherApprovalPage';

import Dashboard from './components/Dashboard';
import StudentHome from './components/StudentHome';
import StudentDashboard from './components/StudentDashboard';
import ExitForm from './components/ExitForm';
import ApprovalPage from './components/ApprovalPage';
import Profile from './components/Profile';
import TeacherProfile from './components/TeacherProfile';
import SecurityDashboard from './components/SecurityDashboard';
import ChangePassword from './components/ChangePassword';
import AdminPasswordReset from './components/AdminPasswordReset';
import ForgotPassword from './components/ForgotPassword';
import ResetPassword from './components/ResetPassword';

const App = () => {
  // Restore the path after 404 redirect
  React.useEffect(() => {
    const redirectPath = sessionStorage.getItem('redirectPath');
    if (redirectPath && redirectPath !== '/') {
      sessionStorage.removeItem('redirectPath');
      window.history.replaceState(null, '', redirectPath);
    }
  }, []);

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Welcome />} />
        <Route path="/login" element={<Login />} /> {/* Add the login route */}
        <Route path="/admin" element={<AdminHome />} /> {/* Add the admin route */}
        <Route path="/students" element={<StudentsList />} />
        <Route path="/create-student-account" element={<CreateStudentAccount />} />
        <Route path="/create-teacher-account" element={<CreateTeacherAccount />} />
        <Route path="/teachers" element={<TeachersList />} />
        <Route path="/teacher-home" element={<TeacherHome />} />
        <Route path="/teacher-dashboard" element={<TeacherDashboard />} />
        <Route path="/teacher-students" element={<TeacherStudents />} />
        <Route path="/teacher-approval" element={<TeacherApprovalPage />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/student-login" element={<Login />} />
        <Route path="/student-home" element={<StudentHome />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/exit-form" element={<ExitForm />} />
        <Route path="/approval" element={<ApprovalPage />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/teacher-profile" element={<TeacherProfile />} />
        <Route path="/security-dashboard" element={<SecurityDashboard />} />
        <Route path="/change-password" element={<ChangePassword />} />
        <Route path="/admin-password-reset" element={<AdminPasswordReset />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </Router>
  );
};

export default App;
