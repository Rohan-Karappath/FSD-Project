import React, { useState, useEffect, useCallback } from 'react';
import './App.css'; 
import { 
  LayoutDashboard, Users, GraduationCap, Library, LogOut, 
  BookOpen, Loader, FileBarChart, Monitor, 
  Calendar, ClipboardList, Lock, Megaphone 
} from 'lucide-react';

// --- ALL PAGE & COMPONENT IMPORTS ---
import UnifiedProfile from './pages/UnifiedProfile';
import StudentRegistry from './pages/StudentRegistry';
import HRFacultyView from './pages/HRFacultyView';
import LibraryView from './pages/LibraryView';
import ReportsView from './pages/ReportsView';
import ResourceManagement from './pages/ResourceManagement';
import AdminAttendance from './pages/AdminAttendance';
import TimetableView from './pages/TimetableView';
import PersonalStudent from './pages/PersonalStudent';
import DashboardView from './pages/DashboardView'; 
import LoginScreen from './components/LoginScreen';
import NoticeCreator from './components/NoticeCreator';

// The New Locked Attendance Tracker
import AttendanceEntry from './pages/AttendanceEntry'; 

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('DASHBOARD');
  const [students, setStudents] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(false);

  // Global Data Fetching: Wrapped in useCallback for stability
  const fetchGlobalData = useCallback(async () => {
    if (!isLoggedIn) return;
    
    setLoading(true);
    try {
      const base_url = 'http://localhost:5000/api';
      const [sRes, fRes, nRes] = await Promise.all([
        fetch(`${base_url}/students`),
        fetch(`${base_url}/faculties`),
        fetch(`${base_url}/notices`)
      ]);

      const sData = await sRes.json();
      const fData = await fRes.json();
      const nData = await nRes.json();

      setStudents(Array.isArray(sData) ? sData : []);
      setFaculties(Array.isArray(fData) ? fData : []);
      setNotices(Array.isArray(nData) ? nData : []);
    } catch (err) {
      console.error("Global Fetch Error:", err);
    } finally {
      setLoading(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    fetchGlobalData();
  }, [fetchGlobalData, user?.id]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const id = e.target.id.value;
    const typedPassword = e.target.password.value;

    // Hardcoded Admin Check
    if (id === 'ADM001' && typedPassword === 'Admin@123') {
      setUser({ id: 'ADM001', name: 'System Admin', role: 'ADM' });
      setIsLoggedIn(true);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier: id, password: typedPassword })
      });
      const data = await response.json();
      
      if (data.success) {
        setUser(data.user);
        setIsLoggedIn(true);
      } else {
        alert(data.message || "Invalid ID or Password");
      }
    } catch (err) {
      alert("Database connection failed. Check your Node server.");
    }
  };

  const renderContent = () => {
    if (loading) return (
      <div className="flex items-center justify-center h-full">
        <Loader className="animate-spin text-blue-600" size={48} />
      </div>
    );
    
    if (!user) return <div className="p-20 text-center font-black">Session Expired. Please Login.</div>;

    switch (activeTab) {
      case 'DASHBOARD': 
        return <DashboardView user={user} userRole={user.role} notices={notices} setNotices={setNotices} />;
      case 'PROFILE': 
        return <UnifiedProfile userData={user} hideAcademic={user.role === 'ADM' || user.role === 'FAC'} />;
      case 'ADMISSIONS': 
        return <StudentRegistry students={students} setStudents={setStudents} />;
      case 'HR': 
        return <HRFacultyView faculties={faculties} setFaculties={setFaculties} />; 
      case 'ACADEMICS': 
        return <PersonalStudent studentData={user} />;
        
      // --- NEW ATTENDANCE SYSTEM WIRED HERE ---
      case 'FACULTY_ATTENDANCE': 
        return <AttendanceEntry students={students} user={user} />;
        
      case 'LIBRARY': 
        return <LibraryView user={user} />;
      case 'ATTENDANCE_CONTROL': 
        return <AdminAttendance />; 
      case 'TIMETABLE': 
        return <TimetableView user={user} />;
      case 'RESOURCES': 
        return <ResourceManagement user={user} />;
      case 'REPORTS': 
        return <ReportsView students={students} />;
      case 'POST_NOTICE': 
        return <NoticeCreator setNotices={setNotices} />;
      default: 
        return <DashboardView user={user} userRole={user.role} notices={notices} setNotices={setNotices} />;
    }
  };

  if (!isLoggedIn) return <LoginScreen handleLogin={handleLogin} />;

  return (
    <div className="erp-layout">
      <header className="erp-header">
        <div className="flex-gap items-center">
          <div className="logo-box">E</div>
          <span className="font-bold text-xl uppercase tracking-tighter">EDUTRACK ERP</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[10px] font-black text-slate-400 uppercase bg-slate-100 px-3 py-1 rounded-full">
            {user?.name || 'User'} ({user?.id || 'N/A'})
          </span>
          <button className="logout-btn flex items-center gap-2" onClick={() => {setIsLoggedIn(false); setUser(null);}}>
            <LogOut size={18} /> Logout
          </button>
        </div>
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
              <button className={`nav-item ${activeTab === 'HR' ? 'active' : ''}`} onClick={() => setActiveTab('HR')}>
                <Users size={18}/> HR Faculty
              </button>
              <button className={`nav-item ${activeTab === 'RESOURCES' ? 'active' : ''}`} onClick={() => setActiveTab('RESOURCES')}>
                <Monitor size={18}/> Manage Resources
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
              <button className={`nav-item ${activeTab === 'POST_NOTICE' ? 'active' : ''}`} onClick={() => setActiveTab('POST_NOTICE')}>
                <Megaphone size={18}/> Post Notice
              </button>
            </>
          )}

          {user.role === 'FAC' && (
            <>
              <div className="sidebar-label">Faculty Portal</div>
              <button className={`nav-item ${activeTab === 'FACULTY_ATTENDANCE' ? 'active' : ''}`} onClick={() => setActiveTab('FACULTY_ATTENDANCE')}>
                <ClipboardList size={18}/> Mark Attendance
              </button>
              <button className={`nav-item ${activeTab === 'TIMETABLE' ? 'active' : ''}`} onClick={() => setActiveTab('TIMETABLE')}>
                <Calendar size={18}/> Edit Timetable
              </button>
              <button className={`nav-item ${activeTab === 'RESOURCES' ? 'active' : ''}`} onClick={() => setActiveTab('RESOURCES')}>
                <Monitor size={18}/> Book Resources
              </button>
              <button className={`nav-item ${activeTab === 'LIBRARY' ? 'active' : ''}`} onClick={() => setActiveTab('LIBRARY')}>
                <Library size={18}/> Digital Library
              </button>
            </>
          )}

          {(user.role === 'STU' || user.role === 'PARENT') && (
            <>
              <div className="sidebar-label">My Space</div>
              <button className={`nav-item ${activeTab === 'ACADEMICS' ? 'active' : ''}`} onClick={() => setActiveTab('ACADEMICS')}>
                <BookOpen size={18}/> Performance
              </button>
              <button className={`nav-item ${activeTab === 'TIMETABLE' ? 'active' : ''}`} onClick={() => setActiveTab('TIMETABLE')}>
                <Calendar size={18}/> Class Schedule
              </button>
              <button className={`nav-item ${activeTab === 'LIBRARY' ? 'active' : ''}`} onClick={() => setActiveTab('LIBRARY')}>
                <Library size={18}/> Campus Library
              </button>
            </>
          )}

          <div className="sidebar-label">General</div>
          <button className={`nav-item ${activeTab === 'PROFILE' ? 'active' : ''}`} onClick={() => setActiveTab('PROFILE')}>
            <Users size={18}/> My Profile
          </button>
        </aside>

        <main className="erp-main-content">
          <div className="glass-effect-container">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;