import React, { useState, useEffect } from 'react';
import { Shield, Lock, Unlock, Search, Loader, CheckCircle, XCircle } from 'lucide-react';

export default function AdminAttendance() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      // Fetches all attendance records to check lock status
      const res = await fetch('http://localhost:5000/api/attendance/all'); 
      const data = await res.json();
      setRecords(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching attendance:", err);
      setLoading(false);
    }
  };

  const handleUnlock = async (id) => {
    if (window.confirm("Unlock this record for Faculty correction?")) {
      try {
        const res = await fetch(`http://localhost:5000/api/attendance/unlock/${id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' }
        });
        
        if (res.ok) {
          alert("Record Unlocked successfully.");
          fetchAttendance(); // Refresh list to show updated status
        }
      } catch (err) {
        alert("Failed to unlock record.");
      }
    }
  };

  const filteredRecords = records.filter(r => 
    r.studentName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.studentId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="text-center p-20"><Loader className="animate-spin mx-auto" /></div>;

  return (
    <div className="fade-in">
      <div className="flex-between mb-6">
        <h1 className="flex-gap">
          <Shield size={28} className="text-primary" /> Attendance Control Center
        </h1>
        <div className="relative w-64">
          <Search className="absolute left-3 top-3 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search Student..." 
            className="input-field-alt pl-10"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="glass-effect">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-200">
              <th className="py-4 px-2">Student</th>
              <th className="py-4 px-2">Date</th>
              <th className="py-4 px-2">Status</th>
              <th className="py-4 px-2">Marked By</th>
              <th className="py-4 px-2">Lock Status</th>
              <th className="py-4 px-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredRecords.map((record) => (
              <tr key={record._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                <td className="py-4 px-2">
                  <div className="font-bold">{record.studentName}</div>
                  <div className="text-xs opacity-60">{record.studentId}</div>
                </td>
                <td className="py-4 px-2">{new Date(record.date).toLocaleDateString()}</td>
                <td className="py-4 px-2">
                  <span className={`badge ${record.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                    {record.status === 'Present' ? <CheckCircle size={12} className="inline mr-1"/> : <XCircle size={12} className="inline mr-1"/>}
                    {record.status}
                  </span>
                </td>
                <td className="py-4 px-2 text-sm">{record.markedBy}</td>
                <td className="py-4 px-2">
                  {record.isLocked ? (
                    <span className="flex items-center gap-1 text-red-600 font-semibold text-xs">
                      <Lock size={14} /> LOCKED
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-green-600 font-semibold text-xs">
                      <Unlock size={14} /> OPEN
                    </span>
                  )}
                </td>
                <td className="py-4 px-2">
                  {record.isLocked && (
                    <button 
                      onClick={() => handleUnlock(record._id)}
                      className="btn-primary py-1 px-3 text-xs flex items-center gap-1"
                    >
                      <Unlock size={14} /> Unlock
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredRecords.length === 0 && (
          <div className="text-center py-10 opacity-50">No attendance records found.</div>
        )}
      </div>
    </div>
  );
}