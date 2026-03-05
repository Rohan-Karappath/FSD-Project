import React, { useState } from 'react';
import { Users, UserPlus, Mail, Briefcase, Phone } from 'lucide-react';

export default function HRFacultyView({ faculties, setFaculties }) {
  const [showAdd, setShowAdd] = useState(false);
  const [formData, setFormData] = useState({
    id: '', name: '', email: '', department: '', designation: '', phone: ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log("Attempting to register:", formData);
    
    try {
      const res = await fetch('http://localhost:5000/api/faculties/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        const newFaculty = await res.json();
        setFaculties([...faculties, newFaculty]);
        setShowAdd(false);
        setFormData({ id: '', name: '', email: '', department: '', designation: '', phone: '' });
        alert("Faculty registered successfully!");
      } else {
        const errorData = await res.json();
        alert(`Error: ${errorData.error || "Failed to add faculty"}`);
      }
    } catch (err) {
      console.error("Connection error:", err);
      alert("Could not connect to the backend server.");
    }
  };

  return (
    <div className="fade-in">
      <div className="flex-between mb-6">
        <h1><Users size={28} /> Faculty Management</h1>
        <button className="btn-primary flex-gap" onClick={() => setShowAdd(!showAdd)}>
          <UserPlus size={18} /> {showAdd ? "Cancel" : "Add Faculty"}
        </button>
      </div>

      {showAdd && (
        <form onSubmit={handleSubmit} className="glass-effect p-6 mb-8">
          <h3 className="mb-4">Register New Faculty Member</h3>
          <div className="grid-3 gap-4">
            <input className="input-field-alt" placeholder="Faculty ID (e.g., FAC101)" required 
              value={formData.id} onChange={e => setFormData({...formData, id: e.target.value})} />
            
            <input className="input-field-alt" placeholder="Full Name" required 
              value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
            
            <input className="input-field-alt" placeholder="Email Address" type="email" required 
              value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            
            <select className="input-field-alt" required value={formData.department} 
              onChange={e => setFormData({...formData, department: e.target.value})}>
              <option value="">Select Department</option>
              <option value="Computer Science">Computer Science</option>
              <option value="Commerce">Commerce</option>
              <option value="Management">Management</option>
            </select>

            <input className="input-field-alt" placeholder="Designation" required 
              value={formData.designation} onChange={e => setFormData({...formData, designation: e.target.value})} />
            
            <input className="input-field-alt" placeholder="Phone Number" 
              value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
          </div>
          <button type="submit" className="btn-primary mt-6 w-full py-3">Register Faculty Member</button>
        </form>
      )}

      <div className="grid-3">
        {faculties?.length > 0 ? faculties.map(fac => (
          <div key={fac.id} className="glass-effect p-6">
            <div className="flex-between mb-4">
              <div className="avatar bg-primary text-white w-10 h-10 flex items-center justify-center rounded-full">
                {fac.name.charAt(0)}
              </div>
              <span className="badge bg-primary/10 text-primary px-2 py-1 rounded text-xs">{fac.id}</span>
            </div>
            <h3 className="mb-2">{fac.name}</h3>
            <p className="flex-gap text-sm opacity-70"><Briefcase size={14} /> {fac.designation}</p>
            <p className="text-xs opacity-60 mt-1">{fac.department}</p>
            <p className="flex-gap text-sm opacity-70 mt-2"><Mail size={14} /> {fac.email}</p>
          </div>
        )) : <div className="col-span-3 text-center opacity-50 py-10">No faculty found. Register someone to begin.</div>}
      </div>
    </div>
  );
}