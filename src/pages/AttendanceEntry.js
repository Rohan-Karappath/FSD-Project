import React, { useState, useEffect } from 'react';
import { Save, Calendar, ShieldAlert, Unlock, UserCheck, UserX, CheckSquare } from 'lucide-react';

// Hardcoded subjects to perfectly match your Exam page
const SUBJECTS_BY_SEMESTER = {
  "Semester 1": ["Introduction to C", "Mathematics I", "Computer Organization", "Communication Skills", "C Programming Lab", "IT Workshop"],
  "Semester 2": ["Data Structures", "Mathematics II", "Operating Systems", "Object Oriented Prog.", "Data Structures Lab", "OOP Lab"],
  "Semester 3": ["Database Management", "Computer Networks", "Software Engineering", "Java Programming", "DBMS Lab", "Java Lab"],
  "Semester 4": ["Web Development", "Theory of Computation", "Design & Analysis of Algorithms", "Python Programming", "Web Dev Lab", "Python Lab"],
  "Semester 5": ["Machine Learning", "Cloud Computing", "Artificial Intelligence", "Cyber Security", "ML Lab", "Mini Project"],
  "Semester 6": ["Data Science", "Internet of Things", "Blockchain Technology", "Software Testing", "Main Project", "Comprehensive Viva"]
};

export default function AttendanceEntry({ students }) {
  const [date, setDate] = useState(new Date().toISOString().split('T'));
  const [semester, setSemester] = useState("Semester 1");
  const [subject, setSubject] = useState("Introduction to C");
  
  const [attendanceData, setAttendanceData] = useState({});
  const [sessionData, setSessionData] = useState(null);

  // Fetch session data from DB when Date, Sem, or Subject changes
  useEffect(() => {
    const checkSession = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/attendance/session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ date, semester, subject })
        });
        const data = await res.json();
        
        if (data.session) {
          setSessionData(data.session);
          const loadedData = {};
          data.session.records.forEach(r => loadedData[r.studentId] = r.status);
          setAttendanceData(loadedData);
        } else {
          setSessionData(null);
          const defaultData = {};
          students?.forEach(s => defaultData[s.id] = 'Present');
          setAttendanceData(defaultData);
        }
      } catch (err) { console.error(err); }
    };
    
    if (students?.length > 0) checkSession();
  }, [date, semester, subject, students]);

  // Toggle individual student status
  const handleToggle = (studentId, status) => {
    if (sessionData?.isLocked) return; 
    setAttendanceData(prev => ({ ...prev, [studentId]: status }));
  };

  // Mark all students present
  const markAllPresent = () => {
    if (sessionData?.isLocked) return;
    const allPresent = {};
    students?.forEach(s => allPresent[s.id] = 'Present');
    setAttendanceData(allPresent);
  };

  // Save & Lock to DB
  const handleSave = async () => {
    const records = students.map(s => ({
      studentId: s.id,
      studentName: s.name,
      status: attendanceData[s.id] || 'Present'
    }));

    try {
      const res = await fetch('http://localhost:5000/api/attendance/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, semester, subject, records })
      });
      const data = await res.json();
      if (data.success) {
        alert("Attendance Saved & Locked!");
        setSessionData(data.session);
      }
    } catch (err) { alert("Save failed."); }
  };

  // Request Unlock
  const handleRequestUnlock = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/attendance/request-unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sessionData._id })
      });
      const data = await res.json();
      if (data.success) {
        alert("Unlock Request sent to Admin!");
        setSessionData(data.session);
      }
    } catch (err) { alert("Request failed."); }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="bg-white rounded-[35px] p-8 shadow-sm border border-slate-100 space-y-8">
        
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
            <Calendar className="text-blue-600" size={36} /> Daily Attendance
          </h1>
          
          {!sessionData?.isLocked && (
            <button onClick={markAllPresent} className="flex items-center gap-2 px-5 py-2.5 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all">
              <CheckSquare size={18} /> Mark All Present
            </button>
          )}
        </div>

        {/* CONTROLS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Date</label>
            <input type="date" className="p-4 bg-slate-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-100" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          
          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Semester</label>
            <select className="p-4 bg-slate-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-100" value={semester} onChange={e => { setSemester(e.target.value); setSubject(SUBJECTS_BY_SEMESTER[e.target.value]); }}>
              {Object.keys(SUBJECTS_BY_SEMESTER).map(sem => <option key={sem} value={sem}>{sem}</option>)}
            </select>
          </div>

          <div className="space-y-2 flex flex-col">
            <label className="text-[10px] font-black uppercase text-slate-400 ml-4">Subject</label>
            <select className="p-4 bg-slate-50 rounded-2xl font-bold border-none outline-none focus:ring-2 focus:ring-blue-100" value={subject} onChange={e => setSubject(e.target.value)}>
              {SUBJECTS_BY_SEMESTER[semester].map(sub => <option key={sub} value={sub}>{sub}</option>)}
            </select>
          </div>
        </div>

        {/* STATUS BANNER */}
        {sessionData?.isLocked && (
          <div className="p-5 bg-red-50 text-red-600 rounded-2xl flex items-center justify-between font-bold border border-red-100 shadow-inner">
            <div className="flex items-center gap-2"><ShieldAlert size={20} /> Attendance Locked by System</div>
            {sessionData.unlockRequested ? (
              <span className="text-orange-500 text-sm animate-pulse">Unlock Pending Admin Approval...</span>
            ) : (
              <button onClick={handleRequestUnlock} className="flex items-center gap-2 px-5 py-2 bg-red-600 text-white rounded-xl text-sm hover:bg-red-700 transition-all shadow-md active:scale-95">
                <Unlock size={16} /> Request Unlock
              </button>
            )}
          </div>
        )}

        {/* STUDENT GRID (THE BOXES) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-6">
          {students?.map(s => {
            const isPresent = attendanceData[s.id] === 'Present';
            const isLocked = sessionData?.isLocked;

            return (
              <div key={s.id} className={`p-5 rounded-2xl border-2 transition-all duration-200 ${
                isLocked ? 'opacity-70 bg-slate-50 border-slate-200 cursor-not-allowed' :
                isPresent ? 'bg-green-50 border-green-400 shadow-sm hover:shadow-md' : 'bg-red-50 border-red-400 shadow-sm hover:shadow-md'
              }`}>
                
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="font-bold text-slate-800 leading-tight">{s.name}</h3>
                    <p className="text-[11px] font-black text-slate-400 uppercase tracking-wider mt-1">{s.id}</p>
                  </div>
                  <div className={`p-2 rounded-full ${isPresent ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                    {isPresent ? <UserCheck size={18} /> : <UserX size={18} />}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleToggle(s.id, 'Present')}
                    disabled={isLocked}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      isPresent ? 'bg-green-500 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Present
                  </button>
                  <button
                    onClick={() => handleToggle(s.id, 'Absent')}
                    disabled={isLocked}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      !isPresent ? 'bg-red-500 text-white shadow-md' : 'bg-white text-slate-400 border border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    Absent
                  </button>
                </div>

              </div>
            );
          })}
        </div>

        {/* SAVE BUTTON */}
        {!sessionData?.isLocked && (
          <div className="pt-4 border-t border-slate-100 mt-8">
            <button onClick={handleSave} className="w-full p-5 bg-blue-700 text-white rounded-2xl shadow-xl font-bold text-lg hover:bg-blue-800 transition-all active:scale-95 flex justify-center items-center gap-2">
              <Save /> Submit & Lock Attendance
            </button>
          </div>
        )}
        
      </div>
    </div>
  );
}