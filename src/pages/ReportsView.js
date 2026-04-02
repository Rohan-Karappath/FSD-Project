import React from 'react';
import { BarChart3, Users, TrendingUp, PieChart } from 'lucide-react';

export default function ReportsView({ students = [] }) {
  const stats = (() => {
    if (!students || students.length === 0) return { avg: "0.00", total: 0 };
    const valid = students.map(s => parseFloat(s.cgpa)).filter(v => !isNaN(v));
    const totalCgpa = valid.reduce((acc, curr) => acc + curr, 0);
    return { 
      avg: valid.length > 0 ? (totalCgpa / valid.length).toFixed(2) : "0.00", 
      total: students.length 
    };
  })();

  return (
    <div className="animate-fade-in">
      <h2 className="text-3xl font-black mb-10 flex items-center gap-3">
        <BarChart3 className="text-blue-600" size={32} /> Institutional Analytics
      </h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="asset-card border-l-8 border-l-blue-600">
          <Users className="text-blue-500 mb-2" size={32} />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Total Enrollment</p>
          <h3 className="text-5xl font-black mt-2">{stats.total}</h3>
        </div>

        <div className="asset-card border-l-8 border-l-green-500">
          <TrendingUp className="text-green-500 mb-2" size={32} />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Avg Batch CGPA</p>
          <h3 className="text-5xl font-black mt-2">{stats.avg}</h3>
        </div>

        <div className="asset-card border-l-8 border-l-orange-500">
          <PieChart className="text-orange-500 mb-2" size={32} />
          <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">Active Departments</p>
          <h3 className="text-5xl font-black mt-2">4</h3>
        </div>
      </div>
    </div>
  );
}