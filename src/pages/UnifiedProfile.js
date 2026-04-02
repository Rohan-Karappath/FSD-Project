import React from 'react';
import { User, Shield, Star, Mail, Phone, MapPin } from 'lucide-react';

export default function UnifiedProfile({ userData, hideAcademic }) {
  if (!userData) return <div className="p-10 text-center">Loading Profile Data...</div>;

  return (
    <div className="profile-container animate-fade-in">
      <div className="flex flex-col md:flex-row items-center gap-10 mb-12">
        <div className="w-32 h-32 bg-blue-600 text-white rounded-[2rem] flex items-center justify-center shadow-2xl shadow-blue-200">
          <User size={64} />
        </div>
        <div className="text-center md:text-left">
          <h2 className="text-5xl font-black text-slate-900">{userData.name}</h2>
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-3">
            <span className="px-5 py-1.5 bg-blue-100 text-blue-700 rounded-xl font-black text-xs uppercase tracking-widest">
              {userData.role} ACCESS
            </span>
            <span className="text-slate-400 font-bold">UID: {userData.id}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        <div className="asset-card">
          <h4 className="flex items-center gap-3 font-black text-lg mb-8 text-slate-700">
            <Shield size={20} className="text-blue-600" /> Identity & Verification
          </h4>
          <div className="space-y-6">
            <div className="flex items-center gap-4 text-slate-600">
              <div className="p-3 bg-slate-50 rounded-lg"><Mail size={18} /></div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Official Email</p>
                <p className="font-bold">{userData.email || 'not-assigned@rajagiri.edu'}</p>
              </div>
            </div>
            <div className="flex items-center gap-4 text-slate-600">
              <div className="p-3 bg-slate-50 rounded-lg"><Phone size={18} /></div>
              <div>
                <p className="text-[10px] font-bold uppercase text-slate-400">Mobile Number</p>
                <p className="font-bold">{userData.phone || '+91 XXXXX XXXXX'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* HIDE ACADEMIC DATA FOR ADMINS AND FACULTY */}
        {!hideAcademic && (
          <div className="asset-card bg-gradient-to-br from-blue-50 to-white border-blue-100">
            <h4 className="flex items-center gap-3 font-black text-lg mb-8 text-blue-800">
              <Star size={20} className="text-blue-600" /> Academic Statistics
            </h4>
            <div className="grid grid-cols-2 gap-8">
              <div className="p-6 bg-white rounded-2xl border border-blue-50">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Current Sem</p>
                <p className="text-4xl font-black text-blue-900 mt-1">{userData.semester || 'N/A'}</p>
              </div>
              <div className="p-6 bg-white rounded-2xl border border-blue-50">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Aggregate CGPA</p>
                <p className="text-4xl font-black text-blue-900 mt-1">{userData.cgpa || '0.00'}</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}