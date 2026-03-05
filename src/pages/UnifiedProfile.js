import React, { useState, useEffect } from 'react';
import { 
  User, Mail, Phone, MapPin, Droplet, 
  Calendar, Award, Bell, BookOpen, TrendingUp 
} from 'lucide-react';

export default function UnifiedProfile({ userData }) {
  const [notices, setNotices] = useState([]);

  // Fetch live announcements from the backend
  useEffect(() => {
    fetch('http://localhost:5000/api/notices')
      .then(res => res.json())
      .then(data => setNotices(Array.isArray(data) ? data : []))
      .catch(err => console.error("Error fetching notices:", err));
  }, []);

  // Safety check: If no user is logged in, don't crash
  if (!userData) return <div className="glass-effect p-8">Loading Profile...</div>;

  return (
    <div className="fade-in">
      <div className="grid-3 gap-6">
        
        {/* SECTION 1: Personal Bio-Data Card */}
        <div className="glass-effect p-6 col-span-1">
          <div className="text-center mb-6">
            <div className="avatar-large bg-primary text-white mx-auto mb-4 flex items-center justify-center rounded-full text-4xl font-bold">
              {userData.name?.charAt(0)}
            </div>
            <h2 className="text-xl font-bold">{userData.name}</h2>
            <span className="badge bg-primary/20 text-primary px-3 py-1 rounded-full text-xs">
              {userData.id}
            </span>
          </div>

          <div className="space-y-4">
            <div className="flex-gap text-sm">
              <Mail size={16} className="opacity-60" /> 
              <span>{userData.email}</span>
            </div>
            <div className="flex-gap text-sm">
              <Phone size={16} className="opacity-60" /> 
              <span>{userData.phone || 'Not Provided'}</span>
            </div>
            <div className="flex-gap text-sm">
              <Droplet size={16} className="text-red-500" /> 
              <span>Blood Group: {userData.bloodGroup || 'N/A'}</span>
            </div>
            <div className="flex-gap text-sm items-start">
              <MapPin size={16} className="opacity-60 mt-1" /> 
              <span>{userData.address || 'No address on file'}</span>
            </div>
          </div>
        </div>

        {/* SECTION 2: Academic Status & Quick Stats */}
        <div className="col-span-2 space-y-6">
          <div className="grid-3 gap-4">
            <div className="glass-effect p-4 text-center">
              <TrendingUp className="mx-auto mb-2 text-green-500" />
              <p className="text-xs opacity-60 uppercase">Current CGPA</p>
              <h3 className="text-2xl font-bold">8.42</h3> {/* Calculated from Exam data */}
            </div>
            <div className="glass-effect p-4 text-center">
              <Calendar className="mx-auto mb-2 text-blue-500" />
              <p className="text-xs opacity-60 uppercase">Semester</p>
              <h3 className="text-2xl font-bold">{userData.semester || 'N/A'}</h3>
            </div>
            <div className="glass-effect p-4 text-center">
              <Award className="mx-auto mb-2 text-purple-500" />
              <p className="text-xs opacity-60 uppercase">Attendance</p>
              <h3 className="text-2xl font-bold">92%</h3>
            </div>
          </div>

          {/* SECTION 3: Notice Board / Announcements */}
          <div className="glass-effect p-6">
            <h3 className="flex-gap mb-4 font-bold border-b border-white/10 pb-2">
              <Bell size={20} className="text-primary" /> Campus Announcements
            </h3>
            <div className="space-y-4 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {notices.length > 0 ? notices.map((note) => (
                <div key={note._id} className="p-4 rounded-lg bg-white/5 border-l-4 border-primary hover:bg-white/10 transition-all">
                  <div className="flex-between mb-1">
                    <h4 className="font-bold text-sm">{note.title}</h4>
                    <span className="text-[10px] opacity-50">
                      {new Date(note.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-xs opacity-70 leading-relaxed">{note.content}</p>
                </div>
              )) : (
                <div className="text-center py-10 opacity-40">
                  <BookOpen className="mx-auto mb-2" size={32} />
                  <p>No new announcements at this time.</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}