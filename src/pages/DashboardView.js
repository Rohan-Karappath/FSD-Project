import React, { useState } from 'react';
import { Megaphone, Plus, Trash2, Calendar, Award, Clock, Loader } from 'lucide-react';

export default function DashboardView({ notices = [], userRole, setNotices, USER_ROLES }) {
  const [newNotice, setNewNotice] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleAddNotice = async () => {
    if (!newNotice.trim()) return;
    setIsSubmitting(true);
    try {
      const res = await fetch('http://localhost:5000/api/notices/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newNotice, createdAt: new Date() }),
      });
      const data = await res.json();
      if (res.ok) {
        setNotices([data, ...notices]);
        setNewNotice("");
      }
    } catch (err) { 
      console.error("Notice error:", err); 
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNotice = async (id) => {
    if (!window.confirm("Delete this announcement?")) return;
    try {
      const res = await fetch(`http://localhost:5000/api/notices/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setNotices(notices.filter(n => n._id !== id));
      }
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  return (
    <div className="fade-in">
      <div className="welcome-banner glass-effect p-6 mb-6">
        <h1>Welcome Back, {userRole === 'ADM' ? 'Administrator' : 'User'}</h1>
        <p className="opacity-70">Stay updated with the latest campus activities.</p>
      </div>

      {/* Statistics Grid - Only visible to Students/Parents */}
      {(userRole === 'STU' || userRole === 'PARENT') && (
        <div className="grid-3 mb-6">
          <div className="stat-card glass-effect">
            <Calendar className="text-blue-400" />
            <div><p>Next Exam</p><h3>March 15</h3></div>
          </div>
          <div className="stat-card glass-effect">
            <Clock className="text-green-400" />
            <div><p>Attendance</p><h3>92%</h3></div>
          </div>
          <div className="stat-card glass-effect">
            <Award className="text-purple-400" />
            <div><p>Rank</p><h3>#4</h3></div>
          </div>
        </div>
      )}

      <div className="notices-section glass-effect p-6">
        <div className="flex-between mb-6">
          <h2 className="flex-gap"><Megaphone /> Campus Announcements</h2>
          
          {/* Admin Notice Input */}
          {userRole === 'ADM' && (
            <div className="flex-gap w-full md:w-auto mt-4 md:mt-0">
              <input 
                className="input-field-alt" 
                placeholder="Publish a new announcement..." 
                value={newNotice}
                onChange={(e) => setNewNotice(e.target.value)}
                disabled={isSubmitting}
              />
              <button 
                onClick={handleAddNotice} 
                className="btn-primary flex-gap"
                disabled={isSubmitting}
              >
                {isSubmitting ? <Loader className="animate-spin" size={18} /> : <Plus size={18} />}
                Post
              </button>
            </div>
          )}
        </div>

        <div className="notice-list space-y-4">
          {/* Safety check: notices?.length prevents "undefined" crashes */}
          {notices?.length > 0 ? notices.map((n) => (
            <div key={n._id} className="notice-item glass-effect p-4 border-l-4 border-primary flex-between">
              <div>
                <p className="font-medium text-slate-800">{n.content}</p>
                <small className="opacity-50 flex items-center gap-1 mt-1">
                  <Clock size={12} /> {new Date(n.createdAt).toLocaleDateString()}
                </small>
              </div>
              {userRole === 'ADM' && (
                <button 
                  onClick={() => handleDeleteNotice(n._id)} 
                  className="text-red-400 hover:text-red-600 transition-colors p-2"
                  title="Delete Notice"
                >
                  <Trash2 size={18} />
                </button>
              )}
            </div>
          )) : (
            <div className="text-center py-10 opacity-50">
              <Megaphone size={40} className="mx-auto mb-2 opacity-20" />
              <p>No new notices today.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}