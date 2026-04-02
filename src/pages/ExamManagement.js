import React, { useState } from 'react';
import { Save, GraduationCap, Book, Percent, ChevronRight } from 'lucide-react';

// THE HARDCODED DICTIONARY - 100% Guaranteed to work instantly
const SUBJECTS_BY_SEMESTER = {
  "Semester 1": ["Introduction to C", "Mathematics I", "Computer Organization", "Communication Skills", "C Programming Lab", "IT Workshop"],
  "Semester 2": ["Data Structures", "Mathematics II", "Operating Systems", "Object Oriented Prog.", "Data Structures Lab", "OOP Lab"],
  "Semester 3": ["Database Management", "Computer Networks", "Software Engineering", "Java Programming", "DBMS Lab", "Java Lab"],
  "Semester 4": ["Web Development", "Theory of Computation", "Design & Analysis of Algorithms", "Python Programming", "Web Dev Lab", "Python Lab"],
  "Semester 5": ["Machine Learning", "Cloud Computing", "Artificial Intelligence", "Cyber Security", "ML Lab", "Mini Project"],
  "Semester 6": ["Data Science", "Internet of Things", "Blockchain Technology", "Software Testing", "Main Project", "Comprehensive Viva"]
};

export default function ExamManagement({ students, setStudents }) {
  const [selectedStudent, setSelectedStudent] = useState("");
  const [semester, setSemester] = useState("Semester 1");
  const [subject, setSubject] = useState("");
  const [score, setScore] = useState("");

  const handleSaveGrade = async () => {
    if (!selectedStudent || !subject || !score) {
      alert("Please select a student, subject, and enter a mark.");
      return;
    }

    const payload = { 
      studentId: selectedStudent, 
      semester: semester, 
      subject: subject, 
      score: score.toString() 
    };

    try {
      const res = await fetch('http://localhost:5000/api/exams/update-marks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        alert(`Success! Mark saved for ${subject}.`);
        setScore(""); 
        
        const update = await fetch('http://localhost:5000/api/students');
        const newData = await update.json();
        setStudents(Array.isArray(newData) ? newData : []);
      } else {
        alert("Error saving: " + data.message);
      }
    } catch (err) {
      alert("Network Error: Make sure your Node server is running.");
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="bg-white rounded-[35px] p-8 shadow-sm border border-slate-100 space-y-8">
        
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-blue-50 rounded-2xl text-blue-600"><GraduationCap size={32}/></div>
          <div>
            <h1 className="text-3xl font-black text-slate-800">Semester Grade Entry</h1>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Faculty Portal</p>
          </div>
        </div>

        {/* 1. STUDENT SELECT */}
        <div className="space-y-2 flex flex-col">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2">
            <ChevronRight size={12} className="text-blue-500" /> Select Student
          </label>
          <select 
            className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold text-slate-700 outline-none" 
            value={selectedStudent} 
            onChange={e => setSelectedStudent(e.target.value)}
          >
            <option value="">-- Choose Student --</option>
            {students?.map(s => <option key={s.id} value={s.id}>{s.name} ({s.id})</option>)}
          </select>
        </div>

        {/* 2. SEMESTER SELECT */}
        <div className="space-y-2 flex flex-col">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2">
            <ChevronRight size={12} className="text-blue-500" /> Semester Number
          </label>
          <select 
            className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold text-slate-700 outline-none" 
            value={semester} 
            onChange={e => {
              setSemester(e.target.value);
              setSubject(""); 
            }}
          >
            {Object.keys(SUBJECTS_BY_SEMESTER).map(sem => (
              <option key={sem} value={sem}>{sem}</option>
            ))}
          </select>
        </div>

        {/* 3. SUBJECT SELECT */}
        <div className="space-y-2 flex flex-col">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2">
            <Book size={12} className="text-blue-500" /> Subject
          </label>
          <select 
            className="w-full p-4 bg-slate-50 rounded-2xl border-none font-bold text-slate-700 outline-none" 
            value={subject} 
            onChange={e => setSubject(e.target.value)}
          >
            <option value="">-- Select Subject --</option>
            {SUBJECTS_BY_SEMESTER[semester].map((sub, index) => (
              <option key={index} value={sub}>{sub}</option>
            ))}
          </select>
        </div>

        {/* 4. MARKS INPUT */}
        <div className="space-y-2 flex flex-col">
          <label className="text-[10px] font-black uppercase text-slate-400 ml-4 flex items-center gap-2">
            <Percent size={12} className="text-blue-500" /> Marks / Grade
          </label>
          <input 
            type="text" 
            placeholder="e.g. A, B, or 85" 
            className="w-full p-4 bg-slate-50 rounded-2xl border-none font-black text-slate-700 outline-none" 
            value={score} 
            onChange={e => setScore(e.target.value)} 
          />
        </div>

        {/* 5. SAVE BUTTON */}
        <div className="pt-6">
          <button 
            onClick={handleSaveGrade} 
            className="p-5 bg-blue-700 text-white rounded-2xl shadow-xl hover:bg-blue-800 transition-all active:scale-95 disabled:bg-slate-200 disabled:shadow-none"
            disabled={!selectedStudent || !subject || !score}
          >
            <Save size={24} />
          </button>
        </div>
        
      </div>
    </div>
  );
}