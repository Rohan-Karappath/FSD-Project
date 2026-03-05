import React, { useState, useEffect } from 'react';
import { FileBarChart, Users, TrendingUp, Megaphone, Download, Loader } from 'lucide-react';
import NoticeCreator from '../components/NoticeCreator'; // Import the component we built

export default function ReportsView() {
  const [stats, setStats] = useState(null);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:5000/api/reports/summary')
      .then(res => res.json())
      .then(data => {
        setStats(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Report fetch error:", err);
        setLoading(false);
      });
  }, []);

  if (loading) return (
    <div className="glass-effect p-20 text-center">
      <Loader className="animate-spin mx-auto mb-2" />
      <p>Generating Institutional Reports...</p>
    </div>
  );

  return (
    <div className="fade-in">
      <div className="flex-between mb-6">
        <h1><FileBarChart size={28} /> Admin Analytics</h1>
        <div className="flex-gap">
          {/* NOTICE TRIGGER BUTTON */}
          <button className="btn-primary flex-gap bg-orange-600" onClick={() => setIsNoticeOpen(true)}>
            <Megaphone size={18} /> Post Announcement
          </button>
          <button className="btn-primary flex-gap" onClick={() => window.print()}>
            <Download size={18} /> Export PDF
          </button>
        </div>
      </div>

      <div className="grid-3 mb-8">
        <div className="glass-effect p-6 text-center">
          <Users className="mx-auto mb-2 text-blue-500" size={32} />
          <p className="opacity-70 text-xs uppercase">Total Enrollment</p>
          <h2 className="text-3xl font-bold">{stats?.totalStudents || 0}</h2>
        </div>
        <div className="glass-effect p-6 text-center">
          <TrendingUp className="mx-auto mb-2 text-green-500" size={32} />
          <p className="opacity-70 text-xs uppercase">Avg College CGPA</p>
          <h2 className="text-3xl font-bold">{stats?.avgCGPA || '0.00'}</h2>
        </div>
        <div className="glass-effect p-6 text-center">
          <div className="mx-auto mb-2 w-8 h-8 rounded-full bg-orange-400" />
          <p className="opacity-70 text-xs uppercase">Active Users</p>
          <h2 className="text-3xl font-bold">88%</h2>
        </div>
      </div>

      <div className="glass-effect p-8">
        <h3 className="mb-6">Department Wise Distribution</h3>
        <div className="flex items-end gap-6 h-48 px-4">
          {stats?.deptDistribution && Object.entries(stats.deptDistribution).map(([dept, val]) => (
            <div key={dept} className="flex-1 flex flex-col items-center gap-2">
              <div 
                className="w-full bg-primary rounded-t-lg transition-all duration-500" 
                style={{ height: `${val}%`, minHeight: '10%' }}
              ></div>
              <span className="text-xs font-bold opacity-70">{dept}</span>
            </div>
          ))}
        </div>
      </div>

      {/* THE MODAL COMPONENT */}
      <NoticeCreator 
        isOpen={isNoticeOpen} 
        onClose={() => setIsNoticeOpen(false)} 
        onNoticeAdded={(newNote) => {
          alert("Announcement Live on Dashboard!");
          // Optional: update a local notice list if you had one on this page
        }} 
      />
    </div>
  );
}