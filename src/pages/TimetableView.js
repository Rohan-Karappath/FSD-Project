import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Clock, User, MapPin, X, Loader2 } from 'lucide-react';

export default function TimetableView({ user }) {
  const [timetable, setTimetable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Form state for Faculty/Admin to add new slots
  const [newSlot, setNewSlot] = useState({
    day: 'Monday', 
    startTime: '', 
    endTime: '', 
    subject: '',
    faculty: user?.role === 'FAC' ? user?.name : '', 
    room: '',
    department: 'Computer Science' // Default value
  });

  useEffect(() => { 
    fetchTimetable(); 
  }, []);

  const fetchTimetable = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/timetable');
      const data = await res.json();
      // Ensure we have an array
      setTimetable(Array.isArray(data) ? data : []);
      setLoading(false);
    } catch (err) { 
      console.error("Fetch error:", err);
      setLoading(false); 
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/timetable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSlot)
      });
      if(res.ok) {
        setShowModal(false);
        fetchTimetable(); // Refresh list
      }
    } catch (err) {
      alert("Failed to save schedule slot");
    }
  };

  // --- THE CHANGE: NO FILTERING ---
  // We simply use the whole timetable array for everyone.
  const filteredData = timetable; 

  if (loading) return (
    <div className="p-20 text-center">
      <Loader2 className="animate-spin mx-auto text-blue-600" size={40} />
      <p className="mt-4 text-slate-400 font-bold uppercase text-[10px] tracking-widest">Loading Academic Schedule...</p>
    </div>
  );

  return (
    <div className="animate-fade-in p-2">
      <header className="mb-8">
        <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
          <Calendar className="text-blue-600" size={32} /> Academic Schedule
        </h1>
        <p className="text-slate-400 font-bold text-[10px] uppercase tracking-widest mt-1">
          Showing Global Schedule (All Departments)
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => (
          <div key={day} className="flex flex-col gap-4">
            <div className="text-center py-2 bg-slate-100 rounded-xl text-blue-800 font-black uppercase text-[10px] tracking-tighter">
              {day}
            </div>
            
            {filteredData.filter(s => s.day === day).length > 0 ? (
              filteredData.filter(s => s.day === day).map(slot => (
                <div key={slot._id} className="asset-card border-l-4 border-l-blue-600 p-4 bg-white shadow-sm hover:translate-y-[-2px] transition-all duration-200">
                  <div className="text-blue-600 font-black text-[10px] mb-2 flex items-center gap-1">
                    <Clock size={12}/> {slot.startTime} - {slot.endTime}
                  </div>
                  <h4 className="font-black text-slate-800 text-sm mb-1 uppercase leading-tight">{slot.subject}</h4>
                  <div className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                    <User size={10}/> {slot.faculty}
                  </div>
                  <div className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded mt-3 inline-block">
                    <MapPin size={10} className="inline mr-1"/>{slot.room}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-10 border-2 border-dashed border-slate-100 rounded-2xl text-slate-200 text-[10px] font-black uppercase">
                No Classes
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Faculty/Admin Action Button */}
      {(user?.role === 'FAC' || user?.role === 'ADM') && (
        <button 
          className="btn-primary fixed bottom-10 right-10 flex items-center gap-2 shadow-2xl scale-110" 
          onClick={() => setShowModal(true)}
        >
          <Plus size={20} /> Add Class Slot
        </button>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z- flex items-center justify-center p-4">
          <div className="glass-effect-container max-w-md w-full p-8 bg-white rounded-3xl shadow-2xl relative">
            <button onClick={() => setShowModal(false)} className="absolute top-4 right-4 text-slate-300 hover:text-slate-600">
              <X size={24} />
            </button>
            <h2 className="text-2xl font-black mb-6 text-slate-800">New Schedule Slot</h2>
            <form onSubmit={handleAddSlot} className="space-y-4">
              <select className="w-full p-3 bg-slate-50 rounded-xl border-none font-bold" value={newSlot.day} onChange={e => setNewSlot({...newSlot, day: e.target.value})}>
                {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(d => <option key={d}>{d}</option>)}
              </select>
              <input placeholder="Subject Name" className="w-full p-3 bg-slate-100 rounded-xl border-none font-bold" onChange={e => setNewSlot({...newSlot, subject: e.target.value})} required />
              <div className="grid grid-cols-2 gap-4">
                <input type="time" className="p-3 bg-slate-50 rounded-xl border-none font-bold w-full" onChange={e => setNewSlot({...newSlot, startTime: e.target.value})} required />
                <input type="time" className="p-3 bg-slate-50 rounded-xl border-none font-bold w-full" onChange={e => setNewSlot({...newSlot, endTime: e.target.value})} required />
              </div>
              <input placeholder="Room / Lab" className="w-full p-3 bg-slate-50 rounded-xl border-none font-bold" onChange={e => setNewSlot({...newSlot, room: e.target.value})} required />
              <button type="submit" className="btn-primary w-full py-4 mt-4 shadow-lg text-lg">Publish Slot</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}