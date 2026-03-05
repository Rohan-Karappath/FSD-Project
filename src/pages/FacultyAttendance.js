import React, { useState } from 'react';
import { CheckSquare, XSquare, Save, Loader } from 'lucide-react';

export default function FacultyAttendance({ students }) {
  const [attendanceData, setAttendanceData] = useState({});
  const [isSaving, setIsSaving] = useState(false);

  // 1. Safety Guard: If students is undefined, show a loading state instead of crashing
  if (!students) {
    return (
      <div className="glass-effect p-8 text-center">
        <Loader className="animate-spin mx-auto mb-2" />
        <p>Loading student list...</p>
      </div>
    );
  }

  const toggleStatus = (id) => {
    setAttendanceData(prev => ({
      ...prev,
      [id]: prev[id] === 'Present' ? 'Absent' : 'Present'
    }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    const records = Object.entries(attendanceData).map(([id, status]) => ({
      studentId: id,
      status: status,
      date: new Date()
    }));

    try {
      const res = await fetch('http://localhost:5000/api/attendance/mark', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ records })
      });
      
      if (res.ok) alert("Attendance saved successfully!");
    } catch (err) {
      alert("Failed to connect to server.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fade-in">
      <div className="flex-between mb-6">
        <h1><CheckSquare size={28} /> Mark Attendance</h1>
        <button 
          className="btn-primary flex-gap" 
          onClick={handleSave}
          disabled={isSaving || Object.keys(attendanceData).length === 0}
        >
          {isSaving ? 'Saving...' : <><Save size={18} /> Save Records</>}
        </button>
      </div>

      <div className="glass-effect overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-white/20">
              <th className="p-4">Student ID</th>
              <th className="p-4">Name</th>
              <th className="p-4">Status</th>
              <th className="p-4">Action</th>
            </tr>
          </thead>
          <tbody>
            {/* 2. Added another safety check here using optional chaining (?.) */}
            {students?.length > 0 ? students.map(student => (
              <tr key={student.id} className="border-t border-white/10">
                <td className="p-4">{student.id}</td>
                <td className="p-4 font-bold">{student.name}</td>
                <td className="p-4">
                  <span className={`badge ${attendanceData[student.id] === 'Present' ? 'bg-green' : 'bg-red'}`}>
                    {attendanceData[student.id] || 'Not Marked'}
                  </span>
                </td>
                <td className="p-4">
                  <button 
                    onClick={() => toggleStatus(student.id)}
                    className="btn-icon bg-white/10"
                  >
                    {attendanceData[student.id] === 'Present' ? <XSquare className="text-red-400" /> : <CheckSquare className="text-green-400" />}
                  </button>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="4" className="p-8 text-center opacity-50">No students found in the registry.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}