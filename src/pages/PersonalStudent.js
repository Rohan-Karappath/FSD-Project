import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Award, TrendingUp, Target, Star, 
  ChevronRight, Lock, Key, Eye, EyeOff, ShieldCheck 
} from "lucide-react";

export default function PersonalStudent({ studentData }) {
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [liveData, setLiveData] = useState(studentData);

  // Sync with database to catch updates from Faculty while student is logged in
  useEffect(() => {
    const refreshData = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/students`);
        const allStudents = await res.json();
        const current = allStudents.find(s => s.id === studentData.id);
        if (current) setLiveData(current);
      } catch (err) {
        console.error("Sync Error:", err);
      }
    };
    refreshData();
  }, [studentData.id]);

  if (!liveData) return <div className="p-10 text-center font-bold">Loading Academic Vault...</div>;

  const handleChangePassword = async () => {
    if (newPassword.length < 6) return alert("Security requirement: Minimum 6 characters.");
    try {
      const res = await fetch('http://localhost:5000/api/students/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: liveData.id, newPassword })
      });
      if (res.ok) {
        alert("Password updated successfully.");
        setShowPasswordModal(false);
        setNewPassword("");
      }
    } catch (err) { alert("Backend connection error."); }
  };

  return (
    <div className="fade-in" style={{ padding: '0 20px 40px' }}>
      {/* HEADER SECTION */}
      <div style={{ 
        background: 'rgba(255, 255, 255, 0.1)', 
        backdropFilter: 'blur(20px)',
        borderRadius: '30px',
        padding: '40px',
        marginBottom: '30px',
        border: '1px solid rgba(255, 255, 255, 0.2)',
        boxShadow: '0 8px 32px 0 rgba(31, 38, 135, 0.15)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <h1 style={{ color: '#1e293b', fontSize: '2.5rem', fontWeight: '900', margin: '0 0 5px' }}>Academic Overview</h1>
            <p style={{ color: '#64748b', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '1.1rem' }}>
              <Star size={18} fill="#6366f1" color="#6366f1" /> Welcome back, <strong>{liveData.name}</strong>
            </p>
            <div style={{ color: '#94a3b8', fontSize: '0.9rem', marginTop: '5px' }}>ID: {liveData.id} | {liveData.department || 'General'}</div>
          </div>
          <button 
            onClick={() => setShowPasswordModal(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: '8px',
              background: '#ffffff', color: '#1e293b', padding: '12px 20px',
              borderRadius: '15px', border: '1px solid #e2e8f0', cursor: 'pointer',
              fontWeight: '700', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)'
            }}
          >
            <Lock size={16} /> Security Settings
          </button>
        </div>
      </div>

      {/* METRIC CARDS */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        {[
          { label: "Attendance Rate", val: `${liveData.attendance || 0}%`, icon: <TrendingUp />, color: "#3b82f6" },
          { label: "Current Semester", val: liveData.semester || "1", icon: <Target />, color: "#8b5cf6" },
          { label: "Academic Standing", val: "Active", icon: <ShieldCheck />, color: "#10b981" },
          { label: "Current GPA", val: liveData.gpa || "0.00", icon: <Award />, color: "#f59e0b" }
        ].map((item, i) => (
          <div key={i} style={{
            background: 'rgba(255, 255, 255, 0.4)', backdropFilter: 'blur(10px)',
            padding: '30px', borderRadius: '25px', border: '1px solid white',
            boxShadow: '0 10px 15px -3px rgba(0,0,0,0.05)'
          }}>
            <div style={{ color: item.color, marginBottom: '15px' }}>{React.cloneElement(item.icon, { size: 32 })}</div>
            <div style={{ fontSize: '2rem', fontWeight: '900', color: '#1e293b' }}>{item.val}</div>
            <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>{item.label}</div>
          </div>
        ))}
      </div>

      {/* MARKS DISPLAY (Fixed to read from history array) */}
      <div style={{ 
        background: 'rgba(255, 255, 255, 0.4)', backdropFilter: 'blur(10px)',
        padding: '40px', borderRadius: '30px', border: '1px solid white'
      }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '1.5rem', marginBottom: '25px', color: '#1e293b' }}>
          <BookOpen size={24} color="#6366f1" /> Subject-wise Performance
        </h3>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          {liveData.history && liveData.history.length > 0 ? (
            liveData.history.map((semData, idx) => (
              <div key={idx} style={{ background: 'rgba(255,255,255,0.6)', padding: '25px', borderRadius: '20px' }}>
                
                {/* Semester Header */}
                <h4 style={{ fontSize: '1.2rem', fontWeight: '800', color: '#334155', marginBottom: '20px', borderBottom: '2px solid #e2e8f0', paddingBottom: '10px' }}>
                  {semData.semester}
                </h4>

                {/* Subjects Grid for this Semester */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '15px' }}>
                  {Object.entries(semData.subjects || {}).map(([sub, score]) => (
                    <div key={sub} style={{ 
                      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                      background: 'white', padding: '20px', borderRadius: '18px',
                      boxShadow: '0 2px 4px rgba(0,0,0,0.02)', border: '1px solid #f1f5f9'
                    }}>
                      <span style={{ color: '#475569', fontWeight: '600', display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <ChevronRight size={16} color="#6366f1" /> {sub}
                      </span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                         <span style={{ fontSize: '0.7rem', color: '#94a3b8', fontWeight: 'bold' }}>SCORE:</span>
                         <span style={{ background: '#1e293b', color: 'white', padding: '8px 15px', borderRadius: '10px', fontWeight: '900' }}>{score || 0}</span>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            ))
          ) : (
            <div style={{ textAlign: 'center', padding: '40px', color: '#94a3b8', background: 'white', borderRadius: '20px' }}>
                No marks published yet. Please contact the Exam Cell.
            </div>
          )}
        </div>
      </div>

      {/* MODAL */}
      {showPasswordModal && (
        <div className="modal-overlay" style={{
          position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
          background: 'rgba(0,0,0,0.4)', backdropFilter: 'blur(8px)',
          display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
        }}>
          <div style={{ background: 'white', padding: '40px', borderRadius: '30px', width: '400px', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)' }}>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '25px', fontWeight: '900' }}>
              <Key size={24} color="#6366f1" /> Security Update
            </h2>
            <div style={{ position: 'relative', marginBottom: '20px' }}>
                <input 
                    type={showPass ? "text" : "password"}
                    style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '2px solid #e2e8f0', outline: 'none' }}
                    placeholder="New password"
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                />
                <button 
                  onClick={() => setShowPass(!showPass)} 
                  style={{ position: 'absolute', right: '15px', top: '15px', background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button onClick={handleChangePassword} style={{ flex: 2, background: '#6366f1', color: 'white', border: 'none', padding: '15px', borderRadius: '12px', fontWeight: '800', cursor: 'pointer' }}>Update</button>
              <button onClick={() => setShowPasswordModal(false)} style={{ flex: 1, background: '#f1f5f9', color: '#475569', border: 'none', padding: '15px', borderRadius: '12px', fontWeight: '800', cursor: 'pointer' }}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}