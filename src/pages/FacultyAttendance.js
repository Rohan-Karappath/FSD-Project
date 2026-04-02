import React, { useState, useEffect } from 'react';
import { CheckSquare, Save, Loader, Award, UserCheck, Search } from 'lucide-react';

export default function FacultyAttendance({ students }) {
  const [activeMode, setActiveMode] = useState('ATTENDANCE'); 
  const [attendanceData, setAttendanceData] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  const [markData, setMarkData] = useState({ 
    studentId: '', 
    semester: 1, 
    subject: '', 
    score: '' 
  });
  const [availableSubjects, setAvailableSubjects] = useState([]);

  // Load subjects based on Student's Dept and selected Sem
  useEffect(() => {
    const fetchFilteredSubjects = async () => {
      if (!markData.studentId) return;
      const selectedStudent = students.find(s => s.id === markData.studentId);
      if (!selectedStudent) return;

      try {
        const res = await fetch(
          `http://localhost:5000/api/subjects/filter?dept=${selectedStudent.department}&sem=${markData.semester}`
        );
        const data = await res.json();
        setAvailableSubjects(data);
      } catch (err) {
        console.error("Subject fetch error:", err);
      }
    };
    fetchFilteredSubjects();
  }, [markData.studentId, markData.semester, students]);

  const handleMarkSubmit = async (e) => {
    e.preventDefault();
    if (!markData.subject || !markData.score) return alert("Select subject and enter marks");
    setIsSaving(true);
    try {
      const res = await fetch('http://localhost:5000/api/exams/submit-mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(markData)
      });
      if (res.ok) {
        alert("Grade saved successfully!");
        setMarkData({ ...markData, score: '', subject: '' });
      }
    } catch (err) { alert("Error saving marks"); }
    finally { setIsSaving(false); }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-4">
           <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg">
             <UserCheck size={28} />
           </div>
           <h1 className="text-3xl font-black text-slate-800 uppercase tracking-tight">Faculty Portal</h1>
        </div>
        
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button 
            className={`px-6 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all ${activeMode === 'ATTENDANCE' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`} 
            onClick={() => setActiveMode('ATTENDANCE')}
          > Attendance </button>
          <button 
            className={`px-6 py-2 rounded-lg font-bold text-xs uppercase tracking-widest transition-all ${activeMode === 'MARKS' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-400'}`} 
            onClick={() => setActiveMode('MARKS')}
          > Grade Entry </button>
        </div>
      </div>

      {activeMode === 'MARKS' ? (
        <div className="asset-card border-2 border-blue-100 p-8 animate-slide-up">
           <div className="flex items-center gap-2 mb-8 text-blue-600">
             <Award size={20} />
             <h2 className="text-lg font-black uppercase tracking-widest">Semester Grade Entry</h2>
           </div>

           <form onSubmit={handleMarkSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="space-y-2">
                <label className="sidebar-label font-bold text-slate-400 uppercase text-[10px]">Select Student</label>
                <select 
                  value={markData.studentId} 
                  onChange={e => setMarkData({...markData, studentId: e.target.value, subject: ''})} 
                  required
                >
                  <option value="">Choose Student</option>
                  {students?.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
                </select>
              </div>

              <div className="space-y-2">
                <label className="sidebar-label font-bold text-slate-400 uppercase text-[10px]">Semester Number</label>
                <select 
                  value={markData.semester} 
                  onChange={e => setMarkData({...markData, semester: parseInt(e.target.value), subject: ''})}
                >
                  {/* ALTERNATE CODE: Hardcoded options to prevent mapping errors */}
                  <option value="1">Semester 1</option>
                  <option value="2">Semester 2</option>
                  <option value="3">Semester 3</option>
                  <option value="4">Semester 4</option>
                  <option value="5">Semester 5</option>
                  <option value="6">Semester 6</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="sidebar-label font-bold text-slate-400 uppercase text-[10px]">Subject</label>
                <select 
                  value={markData.subject} 
                  onChange={e => setMarkData({...markData, subject: e.target.value})} 
                  required
                  className="border-blue-600 border-2 font-bold text-blue-700"
                >
                  <option value="">-- Select Subject --</option>
                  {availableSubjects.map(sub => (
                    <option key={sub._id} value={sub.name}>{sub.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="sidebar-label font-bold text-slate-400 uppercase text-[10px]">Score (0-100)</label>
                <div className="flex gap-2">
                  <input 
                    type="number" 
                    placeholder="Marks" 
                    value={markData.score} 
                    onChange={e => setMarkData({...markData, score: e.target.value})} 
                    required 
                  />
                  <button type="submit" className="btn-primary flex-1" disabled={isSaving}>
                    {isSaving ? <Loader className="animate-spin" size={18}/> : <Save size={18}/>}
                  </button>
                </div>
              </div>
           </form>
        </div>
      ) : (
        <div className="glass-effect-container !max-w-full p-0 overflow-hidden shadow-xl border border-slate-100">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="p-5 sidebar-label uppercase text-[10px]">Student</th>
                <th className="p-5 sidebar-label text-center uppercase text-[10px]">Status</th>
                <th className="p-5 sidebar-label text-right uppercase text-[10px]">Action</th>
              </tr>
            </thead>
            <tbody>
              {students?.map(student => (
                <tr key={student.id} className="border-t border-slate-50">
                  <td className="p-5">
                    <div className="font-black text-slate-800">{student.name}</div>
                    <div className="text-[10px] font-bold text-blue-500 uppercase">{student.id}</div>
                  </td>
                  <td className="p-5 text-center">
                    <span className={`status-pill px-4 text-[10px] font-black uppercase ${attendanceData[student.id] === 'Absent' ? 'bg-red-50 text-red-600' : 'bg-green-50 text-green-600'}`}>
                      {attendanceData[student.id] || 'Present'}
                    </span>
                  </td>
                  <td className="p-5 text-right">
                    <button 
                      onClick={() => setAttendanceData(prev => ({...prev, [student.id]: prev[student.id] === 'Absent' ? 'Present' : 'Absent'}))}
                      className="btn-primary py-2 px-6 text-[10px]"
                    > TOGGLE </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}