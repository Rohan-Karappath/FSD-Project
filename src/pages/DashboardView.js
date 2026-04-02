import React, { useState, useEffect } from 'react';
import { 
  Megaphone, Plus, Trash2, Calendar, Award, Clock, 
  Loader, Send, ShieldCheck, BellRing, BookOpen, Save, Layers, TrendingUp 
} from 'lucide-react';

// Pass 'user' as a prop to get user.id and user.department
export default function DashboardView({ notices = [], userRole, setNotices, user }) {
  const [viewMode, setViewMode] = useState('FEED'); // 'FEED' or 'GRADES'
  const [grades, setGrades] = useState([]);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // --- SUBJECT MASTER STATE ---
  const [showSubjectMaster, setShowSubjectMaster] = useState(false);
  const [subjectData, setSubjectData] = useState({ 
    name: '', 
    code: '', 
    dept: 'Computer Science', 
    sem: 1 
  });

  // --- FETCH GRADES (Only for Students) ---
  useEffect(() => {
    // Added 'user?.id' safety check to prevent crash during initial render
    if (viewMode === 'GRADES' && userRole === 'STU' && user?.id) {
      fetch(`http://localhost:5000/api/exams/student/${user.id}`)
        .then(res => res.json())
        .then(data => setGrades(Array.isArray(data) ? data : []))
        .catch(err => console.error("Error fetching grades:", err));
    }
  }, [viewMode, userRole, user?.id]);

  const handleSaveSubject = async () => {
    if(!subjectData.name || !subjectData.code) return alert("Fill all fields");
    try {
      const res = await fetch('http://localhost:5000/api/subjects/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subjectData)
      });
      if (res.ok) {
        alert(`Success: ${subjectData.name} saved!`);
        setSubjectData({ ...subjectData, name: '', code: '' });
      }
    } catch (err) { alert("Server Connection Error"); }
  };

  const handleAddNotice = async (e) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('http://localhost:5000/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newTitle, content: newContent, createdAt: new Date() }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotices([data, ...notices]);
        setNewTitle(""); setNewContent("");
      }
    } catch (err) { console.error(err); } finally { setIsSubmitting(false); }
  };

  const handleDeleteNotice = async (id) => {
    if (!window.confirm("Delete permanently?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/notices/${id}`, { method: 'DELETE' });
      if (res.ok) setNotices(notices.filter(n => n._id !== id));
    } catch (err) { console.error(err); }
  };

  // --- LOADING GUARD ---
  // If user object is not yet provided by the parent, show a loader instead of crashing
  if (!user && (userRole === 'STU' || userRole === 'FAC')) {
    return (
      <div className="flex flex-col items-center justify-center p-20 opacity-50">
        <Loader className="animate-spin text-blue-600 mb-4" size={40} />
        <p className="font-black text-slate-400 uppercase tracking-widest text-xs">Synchronizing Profile...</p>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* --- TOP HEADER & TOGGLE --- */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-800">
            {viewMode === 'FEED' ? 'Campus Dashboard' : 'Academic Performance'}
          </h1>
          {/* Added '?' to user?.name to handle undefined states safely */}
          <p className="text-slate-500 font-medium">Welcome back, {user?.name || 'User'}</p>
        </div>

        {userRole === 'STU' && (
          <div className="flex bg-slate-100 p-1 rounded-xl">
            <button 
              onClick={() => setViewMode('FEED')}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${viewMode === 'FEED' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
            >
              Announcements
            </button>
            <button 
              onClick={() => setViewMode('GRADES')}
              className={`px-4 py-2 rounded-lg text-[10px] font-black uppercase transition-all ${viewMode === 'GRADES' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-400'}`}
            >
              Grades
            </button>
          </div>
        )}
      </div>

      {viewMode === 'FEED' ? (
        <>
          {/* --- ADMIN ONLY: SUBJECT MASTER CONFIG --- */}
          {userRole === 'ADM' && (
            <div className="asset-card border-2 border-blue-100 mb-8 p-6 bg-white shadow-xl shadow-blue-50/50">
              <button 
                onClick={() => setShowSubjectMaster(!showSubjectMaster)}
                className="flex items-center gap-2 text-blue-600 font-black uppercase tracking-widest text-xs"
              >
                <Layers size={16} /> {showSubjectMaster ? 'Close Master Settings' : 'Configure Subject Master'}
              </button>

              {showSubjectMaster && (
                <div className="mt-6 pt-6 border-t border-slate-100 animate-slide-up">
                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    <input placeholder="Subject Name" value={subjectData.name} onChange={e => setSubjectData({...subjectData, name: e.target.value})} />
                    <input placeholder="Code (CS101)" value={subjectData.code} onChange={e => setSubjectData({...subjectData, code: e.target.value})} />
                    <select value={subjectData.dept} onChange={e => setSubjectData({...subjectData, dept: e.target.value})}>
                      <option>Computer Science</option><option>Psychology</option><option>Commerce</option>
                    </select>
                    <select value={subjectData.sem} onChange={e => setSubjectData({...subjectData, sem: parseInt(e.target.value)})}>
                      <option value="1">Sem 1</option><option value="2">Sem 2</option><option value="3">Sem 3</option>
                      <option value="4">Sem 4</option><option value="5">Sem 5</option><option value="6">Sem 6</option>
                    </select>
                    <button onClick={handleSaveSubject} className="btn-primary flex items-center justify-center gap-2"><Save size={16} /> Save</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* --- STATISTICS (FOR STUDENTS) --- */}
          {(userRole === 'STU' || userRole === 'PARENT') && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
              <div className="asset-card flex-row gap-4 items-center border-l-4 border-l-blue-400">
                <div className="p-3 bg-blue-50 text-blue-600 rounded-xl"><Calendar size={24} /></div>
                {/* Added '?' to user?.department to prevent "Cannot read property of undefined" */}
                <div><p className="sidebar-label mb-0">Department</p><h3 className="text-xl font-black">{user?.department || 'N/A'}</h3></div>
              </div>
              <div className="asset-card flex-row gap-4 items-center border-l-4 border-l-green-400">
                <div className="p-3 bg-green-50 text-green-600 rounded-xl"><Clock size={24} /></div>
                {/* Added '?' to user?.semester */}
                <div><p className="sidebar-label mb-0">Semester</p><h3 className="text-xl font-black">Sem {user?.semester || 'N/A'}</h3></div>
              </div>
              <div className="asset-card flex-row gap-4 items-center border-l-4 border-l-purple-400">
                <div className="p-3 bg-purple-50 text-purple-600 rounded-xl"><Award size={24} /></div>
                <div><p className="sidebar-label mb-0">Attendance</p><h3 className="text-xl font-black">94%</h3></div>
              </div>
            </div>
          )}

          {/* --- QUICK BROADCAST (ADMIN) --- */}
          {userRole === 'ADM' && (
            <div className="asset-card mb-10 border-dashed border-2 border-blue-200">
              <h2 className="text-xl font-black mb-6 flex items-center gap-2"><Megaphone className="text-blue-600" size={20} /> Quick Broadcast</h2>
              <form onSubmit={handleAddNotice} className="space-y-4">
                <input className="w-full" placeholder="Announcement Title" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} />
                <textarea className="w-full h-24" placeholder="Content..." value={newContent} onChange={(e) => setNewContent(e.target.value)} />
                <div className="flex justify-end">
                  <button type="submit" className="btn-primary flex gap-2" disabled={isSubmitting}>
                    {isSubmitting ? <Loader className="animate-spin" size={18} /> : <Send size={18} />} Post
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* --- ANNOUNCEMENTS FEED --- */}
          <h2 className="sidebar-label mb-6 text-slate-400 tracking-[0.2em]">Latest Announcements</h2>
          <div className="grid-container">
            {notices.map((n) => (
              <div key={n._id} className="asset-card border-l-4 border-l-blue-600">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-lg font-black text-slate-800">{n.title}</h3>
                    <small className="opacity-50 font-bold"><Clock size={12} className="inline mr-1"/>{new Date(n.createdAt).toLocaleDateString()}</small>
                  </div>
                  {userRole === 'ADM' && (
                    <button onClick={() => handleDeleteNotice(n._id)} className="text-slate-300 hover:text-red-500"><Trash2 size={18} /></button>
                  )}
                </div>
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 mt-4">
                  <p className="text-slate-600 text-sm whitespace-pre-wrap">{n.content}</p>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        /* --- GRADES VIEW (ONLY FOR STUDENTS) --- */
        <div className="glass-effect-container p-0 overflow-hidden shadow-2xl border border-slate-100 animate-slide-up">
          <table className="w-full text-left">
            <thead className="bg-slate-50 border-b border-slate-100">
              <tr>
                <th className="p-6 sidebar-label uppercase text-[10px]">Subject Name</th>
                <th className="p-6 sidebar-label uppercase text-[10px] text-center">Marks</th>
                <th className="p-6 sidebar-label uppercase text-[10px] text-right">Result</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {grades.length > 0 ? grades.map((g, i) => (
                <tr key={i} className="hover:bg-blue-50/50">
                  <td className="p-6 font-black text-slate-800">{g.subject}</td>
                  <td className="p-6 text-center font-bold text-slate-800">{g.score} <span className="text-slate-300">/ 100</span></td>
                  <td className="p-6 text-right">
                    <span className={`px-4 py-1 rounded-full text-[10px] font-black uppercase ${g.score >= 40 ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                      {g.score >= 40 ? 'Passed' : 'Failed'}
                    </span>
                  </td>
                </tr>
              )) : (
                <tr><td colSpan="3" className="p-20 text-center text-slate-400 font-bold uppercase tracking-widest text-xs">No grades published yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}