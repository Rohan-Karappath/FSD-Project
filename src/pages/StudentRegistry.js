import React, { useState } from 'react';
import { UserPlus, Search, GraduationCap, Home, Phone, Briefcase, BookOpen } from 'lucide-react';

export default function StudentRegistry({ students, setStudents }) {
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  
  const [formData, setFormData] = useState({
    id: '', 
    name: '', 
    email: '', 
    department: 'Computer Science', 
    semester: 1,
    phone: '', 
    bloodGroup: '', 
    guardianName: '', 
    address: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/students/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        const newStudent = await res.json();
        setStudents([...students, newStudent]);
        setShowAdd(false);
        setFormData({ 
          id: '', name: '', email: '', department: 'Computer Science', 
          semester: 1, phone: '', bloodGroup: '', guardianName: '', address: '' 
        });
      } else {
        alert("Error: Student ID might already exist.");
      }
    } catch (err) { 
      console.error("Admissions error:", err); 
    }
  };

  const filteredStudents = students?.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || s.id.includes(search)
  );

  return (
    <div className="animate-fade-in">
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-4">
           <div className="p-3 bg-blue-600 text-white rounded-2xl shadow-lg">
             <GraduationCap size={28} />
           </div>
           <div>
             <h1 className="text-3xl font-black text-slate-800">Student Admissions</h1>
             <p className="text-slate-500 font-bold text-xs uppercase tracking-widest">Registry & Enrollment</p>
           </div>
        </div>
        
        <div className="flex gap-4">
          <div className="search-bar glass-effect px-4 py-2 flex items-center gap-3 border border-slate-200 rounded-xl">
            <Search size={18} className="text-slate-400" />
            <input 
              className="bg-transparent border-none outline-none text-sm font-medium w-64" 
              placeholder="Search ID or Name..." 
              onChange={e => setSearch(e.target.value)} 
            />
          </div>
          <button className="btn-primary flex items-center gap-2" onClick={() => setShowAdd(!showAdd)}>
            <UserPlus size={18} /> New Entry
          </button>
        </div>
      </div>

      {showAdd && (
        <div className="asset-card border-dashed border-2 border-blue-200 mb-10 animate-slide-up shadow-xl">
          <div className="flex items-center gap-2 mb-8 text-blue-600">
            <Briefcase size={20} />
            <h3 className="text-lg font-black uppercase tracking-widest">Bio-Data Enrollment</h3>
          </div>

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="sidebar-label font-bold text-slate-600">Student ID</label>
              <input placeholder="STU101" required value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} />
            </div>
            
            <div className="space-y-2">
              <label className="sidebar-label font-bold text-slate-600">Full Name</label>
              <input placeholder="Full Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            </div>

            <div className="space-y-2">
              <label className="sidebar-label font-bold text-slate-600">Email Address</label>
              <input placeholder="email@college.edu" type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>
            
            <div className="space-y-2">
              <label className="sidebar-label font-bold text-slate-600">Department</label>
              <select value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} required>
                <option value="Computer Science">Computer Science</option>
                <option value="Commerce">Commerce</option>
                <option value="Management">Management</option>
                <option value="Engineering">Engineering</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="sidebar-label font-bold text-slate-600">Semester</label>
              <select 
                value={formData.semester} 
                onChange={e => setFormData({...formData, semester: parseInt(e.target.value)})}
              >
                {/* HARDCODED OPTIONS: No more .map errors */}
                <option value="1">Semester 1</option>
                <option value="2">Semester 2</option>
                <option value="3">Semester 3</option>
                <option value="4">Semester 4</option>
                <option value="5">Semester 5</option>
                <option value="6">Semester 6</option>
                <option value="7">Semester 7</option>
                <option value="8">Semester 8</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="sidebar-label font-bold text-slate-600">Mobile Number</label>
              <input placeholder="+91..." value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            </div>

            <button type="submit" className="btn-primary md:col-span-3 py-4 text-lg mt-4 shadow-xl">
              Complete Student Registration
            </button>
          </form>
        </div>
      )}

      {/* STUDENT TABLE */}
      <div className="glass-effect-container !max-w-full overflow-hidden p-0 border border-slate-200">
        <table className="w-full text-left">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr>
              <th className="p-6 sidebar-label">Student Profile</th>
              <th className="p-6 sidebar-label">Academic Stream</th>
              <th className="p-6 sidebar-label">Contact Info</th>
              <th className="p-6 sidebar-label text-right">Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredStudents?.map(s => (
              <tr key={s.id} className="hover:bg-blue-50/50 transition-all group">
                <td className="p-6">
                   <div className="font-black text-slate-800 text-lg group-hover:text-blue-600">{s.name}</div>
                   <div className="text-xs font-black text-blue-500 uppercase tracking-widest">{s.id}</div>
                </td>
                <td className="p-6">
                  <div className="flex items-center gap-2 font-bold text-slate-600">
                    <BookOpen size={14} className="text-slate-300" />
                    {s.department}
                  </div>
                  <div className="badge-admin mt-2 inline-block px-3 py-1 rounded-lg text-[10px]">
                    Current Sem: {s.semester}
                  </div>
                </td>
                <td className="p-6">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500 mb-1">
                    <Phone size={14} className="text-blue-400" /> {s.phone || 'N/A'}
                  </div>
                </td>
                <td className="p-6 text-right">
                   <span className="status-pill returned text-[10px] font-black uppercase px-4">Verified</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}