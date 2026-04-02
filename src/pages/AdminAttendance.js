import React, { useState, useEffect } from 'react';
import { ShieldCheck, Unlock, Lock, AlertCircle } from 'lucide-react';

export default function AdminAttendance() {
  const [sessions, setSessions] = useState([]);

  // Fetch all sessions from the database
  const fetchSessions = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/attendance/all-sessions');
      const data = await res.json();
      if (Array.isArray(data)) {
        setSessions(data);
      }
    } catch (err) { 
      console.error("Failed to fetch sessions", err); 
    }
  };

  useEffect(() => {
    fetchSessions();
  }, []);

  // Admin approves the unlock
  const handleApproveUnlock = async (sessionId) => {
    if (!window.confirm("Are you sure you want to unlock this session for the faculty?")) return;

    try {
      const res = await fetch('http://localhost:5000/api/attendance/admin-unlock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId })
      });
      const data = await res.json();
      if (data.success) {
        alert("Success! Session is now unlocked.");
        fetchSessions(); // Refresh the list instantly
      }
    } catch (err) { 
      alert("Network error while unlocking."); 
    }
  };

  // Separate the sessions into "Pending Requests" and "Standard History"
  const pendingRequests = sessions.filter(s => s.unlockRequested);
  const otherSessions = sessions.filter(s => !s.unlockRequested);

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <div className="bg-white rounded-[35px] p-8 shadow-sm border border-slate-100 space-y-8">
        
        <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
          <ShieldCheck className="text-blue-600" size={36} /> Attendance Control
        </h1>

        {/* SECTION 1: PENDING UNLOCK REQUESTS */}
        <div>
          <h2 className="text-xl font-bold text-slate-700 flex items-center gap-2 mb-4">
            <AlertCircle className="text-orange-500" /> Pending Unlock Requests ({pendingRequests.length})
          </h2>
          
          {pendingRequests.length === 0 ? (
            <div className="p-6 bg-slate-50 rounded-2xl text-center text-slate-400 font-bold border border-slate-100">
              No faculty unlock requests pending. All clear!
            </div>
          ) : (
            <div className="space-y-4">
              {pendingRequests.map(session => (
                <div key={session._id} className="p-5 bg-orange-50 border border-orange-200 rounded-2xl flex justify-between items-center shadow-sm">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="bg-orange-200 text-orange-800 text-[10px] font-black px-2 py-1 rounded-md uppercase tracking-wider">Unlock Requested</span>
                      <span className="font-bold text-slate-800">{session.date}</span>
                    </div>
                    <p className="font-black text-lg text-slate-800">{session.subject}</p>
                    <p className="text-sm text-slate-500 font-bold">{session.semester} • {session.records.length} Students</p>
                  </div>
                  
                  <button 
                    onClick={() => handleApproveUnlock(session._id)}
                    className="flex items-center gap-2 bg-orange-500 text-white px-6 py-3 rounded-xl font-bold shadow-md hover:bg-orange-600 transition-all active:scale-95"
                  >
                    <Unlock size={18} /> Approve Unlock
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* SECTION 2: ATTENDANCE HISTORY (Read-Only) */}
        <div className="pt-8 border-t border-slate-100">
          <h2 className="text-xl font-bold text-slate-700 mb-4">Recent Attendance History</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {otherSessions.map(session => (
              <div key={session._id} className="p-5 bg-slate-50 border border-slate-100 rounded-2xl flex justify-between items-center">
                <div>
                  <p className="font-bold text-slate-800">{session.subject}</p>
                  <p className="text-xs font-bold text-slate-400">{session.date} • {session.semester}</p>
                </div>
                <div>
                  {session.isLocked ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-slate-500 bg-slate-200 px-3 py-1 rounded-lg">
                      <Lock size={12} /> Locked
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 px-3 py-1 rounded-lg">
                      <Unlock size={12} /> Unlocked
                    </span>
                  )}
                </div>
              </div>
            ))}
            
            {otherSessions.length === 0 && (
              <p className="text-slate-400 font-bold col-span-2">No attendance history found.</p>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}