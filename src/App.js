import React, { useState, useEffect } from 'react';
import './App.css'; 
import { 
  LayoutDashboard, Users, GraduationCap, Library, LogOut, 
  Shield, BookOpen, Loader, FileBarChart, Monitor, 
  Calendar, ClipboardList, Lock 
} from 'lucide-react';

// --- ALL 14 PAGE & COMPONENT IMPORTS ---
import UnifiedProfile from './pages/UnifiedProfile';
import StudentRegistry from './pages/StudentRegistry';
import HRFacultyView from './pages/HRFacultyView';
import LibraryView from './pages/LibraryView';
import ExamManagement from './pages/ExamManagement';
import ReportsView from './pages/ReportsView';
import ResourceManagement from './pages/ResourceManagement';
import AdminAttendance from './pages/AdminAttendance';
import FacultyAttendance from './pages/FacultyAttendance';
import TimetableView from './pages/TimetableView';
import PersonalStudent from './pages/PersonalStudent';
import DashboardView from './pages/DashboardView'; 
import LoginScreen from './components/LoginScreen';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [students, setStudents] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(false);

  // Global Data Fetching: Restored for HR and Admissions
  useEffect(() => {
    if (isLoggedIn && (user?.role === 'ADM' || user?.role === 'FAC')) {
      setLoading(true);
      Promise.all([
        fetch('http://localhost:5000/api/students').then(res => res.json()),
        fetch('http://localhost:5000/api/faculties').then(res => res.json()),
        fetch('http://localhost:5000/api/notices').then(res => res.json())
      ]).then(([sData, fData, nData]) => {
        setStudents(sData || []);
        setFaculties(fData || []);
        setNotices(nData || []);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [isLoggedIn, user]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const id = e.target.id.value;
    const typedPassword = e.target.password.value;

    if (id === 'ADM001' && typedPassword === 'Admin@123') {
      setUser({ id: 'ADM001', name: 'System Admin', role: 'ADM' });
      setIsLoggedIn(true);
      return;
    }

    try {
      const sRes = await fetch(`http://localhost:5000/api/students/${id}`);
      if (sRes.ok) {
        const sData = await sRes.json();
        // Check for Rohan K's database password
        if (typedPassword === sData.password) {
          const role = (id.startsWith('PAR') || id.startsWith('PRN')) ? 'PARENT' : 'STU';
          setUser({ ...sData, role });
          setIsLoggedIn(true);
          return;
        }
      }

      const fRes = await fetch(`http://localhost:5000/api/faculties/${id}`);
      if (fRes.ok) {
        const fData = await fRes.json();
        if (typedPassword === fData.password) {
          setUser({ ...fData, role: 'FAC' });
          setIsLoggedIn(true);
          return;
        }
      }
      alert("Invalid ID or Password");
    } catch (err) {
      alert("Database connection failed. Please check your server.");
    }
  };

  const renderContent = () => {
    if (loading) return <div className="text-center p-20"><Loader className="animate-spin mx-auto" /></div>;

    switch (activeTab) {
      case 'DASHBOARD': return <DashboardView userRole={user.role} notices={notices} setNotices={setNotices} />;
      case 'PROFILE': return <UnifiedProfile userData={user} />;
      case 'ADMISSIONS': return <StudentRegistry students={students} setStudents={setStudents} />;
      case 'HR': return <HRFacultyView faculties={faculties} setFaculties={setFaculties} />; // Restored
      case 'ACADEMICS': return <PersonalStudent studentData={user} />;
      case 'EXAMS': return <ExamManagement students={students} setStudents={setStudents} />;
      case 'LIBRARY': return <LibraryView user={user} />;
      case 'FACULTY_ATTENDANCE': return <FacultyAttendance students={students} user={user} />;
      case 'ATTENDANCE_CONTROL': return <AdminAttendance />; 
      case 'TIMETABLE': return <TimetableView user={user} />;
      case 'RESOURCES': return <ResourceManagement user={user} />;
      case 'REPORTS': return <ReportsView />;
      default: return <DashboardView userRole={user.role} notices={notices} />;
    }
  };

  if (!isLoggedIn) return <LoginScreen handleLogin={handleLogin} />;

  return (
    <div className="erp-layout">
      <header className="erp-header">
        <div className="flex-gap">
          <div className="logo-box">E</div>
          <span className="font-bold text-xl">EDUTRACK ERP</span>
        </div>
        <button className="logout-btn" onClick={() => {setIsLoggedIn(false); setUser(null);}}>
          <LogOut size={18} /> Logout
        </button>
      </header>

      <div className="erp-container">
        <aside className="erp-sidebar">
          <button className={`nav-item ${activeTab === 'DASHBOARD' ? 'active' : ''}`} onClick={() => setActiveTab('DASHBOARD')}>
            <LayoutDashboard size={18}/> Home
          </button>
          
          {user.role === 'ADM' && (
            <>
              <div className="sidebar-label">Admin Portal</div>
              <button className={`nav-item ${activeTab === 'ADMISSIONS' ? 'active' : ''}`} onClick={() => setActiveTab('ADMISSIONS')}>
                <GraduationCap size={18}/> Admissions
              </button>
              {/* HR Faculty Button Restored */}
              <button className={`nav-item ${activeTab === 'HR' ? 'active' : ''}`} onClick={() => setActiveTab('HR')}>
                <Users size={18}/> HR Faculty
              </button>
              <button className={`nav-item ${activeTab === 'LIBRARY' ? 'active' : ''}`} onClick={() => setActiveTab('LIBRARY')}>
                <Library size={18}/> Manage Library
              </button>
              <button className={`nav-item ${activeTab === 'ATTENDANCE_CONTROL' ? 'active' : ''}`} onClick={() => setActiveTab('ATTENDANCE_CONTROL')}>
                <Lock size={18}/> Unlock Attendance
              </button>
              <button className={`nav-item ${activeTab === 'REPORTS' ? 'active' : ''}`} onClick={() => setActiveTab('REPORTS')}>
                <FileBarChart size={18}/> Analytics
              </button>
            </>
          )}

          {user.role === 'FAC' && (
            <>
              <div className="sidebar-label">Faculty Portal</div>
              <button className="nav-item" onClick={() => setActiveTab('FACULTY_ATTENDANCE')}><ClipboardList size={18}/> Mark Attendance</button>
              <button className="nav-item" onClick={() => setActiveTab('TIMETABLE')}><Calendar size={18}/> Edit Timetable</button>
              <button className="nav-item" onClick={() => setActiveTab('RESOURCES')}><Monitor size={18}/> Book Resources</button>
            </>
          )}

          {(user.role === 'STU' || user.role === 'PARENT') && (
            <>
              <div className="sidebar-label">My Space</div>
              <button className="nav-item" onClick={() => setActiveTab('ACADEMICS')}><BookOpen size={18}/> Performance</button>
              <button className="nav-item" onClick={() => setActiveTab('TIMETABLE')}><Calendar size={18}/> Class Schedule</button>
            </>
          )}

          <div className="sidebar-label">General</div>
          <button className={`nav-item ${activeTab === 'PROFILE' ? 'active' : ''}`} onClick={() => setActiveTab('PROFILE')}><Users size={18}/> My Profile</button>
        </aside>

        <main className="erp-main-content">
          <div className="glass-effect">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;