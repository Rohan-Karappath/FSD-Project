import React, { useState } from 'react';
import { Calculator, Save, BookOpen } from 'lucide-react';

export default function ExamManagement({ students, setStudents }) {
  const [selectedStudent, setSelectedStudent] = useState("");
  const [marks, setMarks] = useState({ S1: 0, S2: 0, S3: 0, S4: 0, S5: 0 });

  // Safety: Ensure students exists before calculating
  const calculateGPA = () => {
    const total = Object.values(marks).reduce((acc, val) => acc + parseInt(val || 0), 0);
    return ((total / 5) / 10).toFixed(2);
  };

  const handleSave = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/exams/update-marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: selectedStudent, marks, gpa: calculateGPA() })
      });
      if (res.ok) {
        alert("Results Published!");
        const update = await fetch('http://localhost:5000/api/students');
        setStudents(await update.json());
      }
    } catch (err) { alert("Server Error"); }
  };

  return (
    <div className="fade-in">
      <div className="flex-between mb-6">
        <h1><Calculator /> Exam Cell</h1>
        <button className="btn-primary" onClick={handleSave} disabled={!selectedStudent}>Save Marks</button>
      </div>
      <div className="grid-3 gap-6">
        <div className="glass-effect p-6">
          <label className="text-xs">Select Student</label>
          <select className="input-field-alt" onChange={(e) => setSelectedStudent(e.target.value)}>
            <option value="">Choose...</option>
            {/* Array check prevents the 'map' crash */}
            {students?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
        <div className="glass-effect p-6 col-span-2">
          <div className="grid-3 gap-4">
            {Object.keys(marks).map(sub => (
              <div key={sub}>
                <label className="text-xs">{sub}</label>
                <input type="number" className="input-field-alt" 
                  onChange={(e) => setMarks({...marks, [sub]: e.target.value})} />
              </div>
            ))}
          </div>
          <h2 className="mt-6 text-center text-primary">GPA: {calculateGPA()}</h2>
        </div>
      </div>
    </div>
  );
}