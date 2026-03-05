import React, { useState } from 'react';
import { UserPlus, Search, GraduationCap, Droplet, Home, Phone } from 'lucide-react';

export default function StudentRegistry({ students, setStudents }) {
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({
    id: '', name: '', email: '', department: '', semester: 1,
    phone: '', bloodGroup: '', guardianName: '', address: ''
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
        setFormData({ id: '', name: '', email: '', department: '', semester: 1, phone: '', bloodGroup: '', guardianName: '', address: '' });
      } else {
        alert("Error: ID might already exist.");
      }
    } catch (err) { console.error("Admissions error:", err); }
  };

  const filteredStudents = students?.filter(s => 
    s.name.toLowerCase().includes(search.toLowerCase()) || s.id.includes(search)
  );

  return (
    <div className="fade-in">
      <div className="flex-between mb-6">
        <h1><GraduationCap size={28} /> Student Admissions</h1>
        <div className="flex-gap">
          <div className="search-bar glass-effect px-4 py-2 flex items-center gap-2">
            <Search size={18} />
            <input className="bg-transparent border-none outline-none text-sm" placeholder="Search ID or Name..." onChange={e => setSearch(e.target.value)} />
          </div>
          <button className="btn-primary flex-gap" onClick={() => setShowAdd(!showAdd)}>
            <UserPlus size={18} /> New Admission
          </button>
        </div>
      </div>

      {showAdd && (
        <form onSubmit={handleSubmit} className="glass-effect p-8 mb-8">
          <h3 className="mb-6 border-b pb-2">Student Bio-Data Form</h3>
          <div className="grid-3 gap-4">
            <input className="input-field-alt" placeholder="Student ID (STU101)" required value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} />
            <input className="input-field-alt" placeholder="Full Name" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            <input className="input-field-alt" placeholder="Email Address" type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            
            <select className="input-field-alt" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} required>
              <option value="">Select Department</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Commerce">Commerce</option>
              <option value="Management">Management</option>
            </select>

            <input className="input-field-alt" type="number" placeholder="Current Semester" value={formData.semester} onChange={e => setFormData({...formData, semester: e.target.value})} />
            <input className="input-field-alt" placeholder="Phone Number" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
            <input className="input-field-alt" placeholder="Blood Group (e.g. O+)" value={formData.bloodGroup} onChange={e => setFormData({...formData, bloodGroup: e.target.value})} />
            <input className="input-field-alt" placeholder="Guardian Name" value={formData.guardianName} onChange={e => setFormData({...formData, guardianName: e.target.value})} />
            <input className="input-field-alt" placeholder="Residential Address" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} />
          </div>
          <button type="submit" className="btn-primary mt-6 w-full py-3">Complete Registration</button>
        </form>
      )}

      <div className="glass-effect overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-white/10">
            <tr>
              <th className="p-4">ID</th>
              <th className="p-4">Name</th>
              <th className="p-4">Department</th>
              <th className="p-4">Contact</th>
            </tr>
          </thead>
          <tbody>
            {filteredStudents?.map(s => (
              <tr key={s.id} className="border-t border-white/5">
                <td className="p-4">{s.id}</td>
                <td className="p-4 font-bold">{s.name}</td>
                <td className="p-4">{s.department} (Sem {s.semester})</td>
                <td className="p-4 text-xs">
                  <div className="flex-gap"><Phone size={12}/> {s.phone}</div>
                  <div className="flex-gap opacity-70"><Home size={12}/> {s.address}</div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}