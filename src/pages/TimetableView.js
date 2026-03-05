import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Trash2, Clock, BookOpen, User, Edit } from 'lucide-react';

export default function TimetableView({ user }) {
  const [timetable, setTimetable] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [newSlot, setNewSlot] = useState({
    day: 'Monday',
    startTime: '',
    endTime: '',
    subject: '',
    facultyName: user.role === 'FAC' ? user.name : '',
    room: ''
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

  useEffect(() => {
    fetchTimetable();
  }, []);

  const fetchTimetable = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/timetable');
      const data = await res.json();
      setTimetable(data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching timetable:", err);
      setLoading(false);
    }
  };

  const handleAddSlot = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/timetable/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSlot)
      });
      if (res.ok) {
        setShowModal(false);
        fetchTimetable();
        setNewSlot({ ...newSlot, startTime: '', endTime: '', subject: '', room: '' });
      }
    } catch (err) {
      alert("Failed to add slot");
    }
  };

  const deleteSlot = async (id) => {
    if (window.confirm("Remove this class from the schedule?")) {
      await fetch(`http://localhost:5000/api/timetable/${id}`, { method: 'DELETE' });
      fetchTimetable();
    }
  };

  if (loading) return <div className="text-center p-20">Loading Schedule...</div>;

  return (
    <div className="fade-in">
      <div className="flex-between mb-6">
        <h1 className="flex-gap"><Calendar size={28} className="text-primary" /> Semester Timetable</h1>
        {user.role === 'FAC' && (
          <button className="btn-primary flex-gap" onClick={() => setShowModal(true)}>
            <Plus size={18} /> Add Class Slot
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        {days.map(day => (
          <div key={day} className="timetable-column">
            <div className="day-header">{day}</div>
            <div className="slot-container">
              {timetable.filter(slot => slot.day === day)
                .sort((a, b) => a.startTime.localeCompare(b.startTime))
                .map(slot => (
                <div key={slot._id} className="glass-effect slot-card mb-3 p-3 relative hover:scale-105 transition-transform">
                  <div className="text-primary font-bold flex items-center gap-1 mb-1">
                    <Clock size={14} /> {slot.startTime} - {slot.endTime}
                  </div>
                  <div className="font-bold text-slate-800 flex items-center gap-1">
                    <BookOpen size={14} /> {slot.subject}
                  </div>
                  <div className="text-xs opacity-70 flex items-center gap-1">
                    <User size={12} /> {slot.facultyName}
                  </div>
                  <div className="text-xs mt-1 font-mono bg-indigo-50 px-2 py-1 rounded inline-block">
                    Room: {slot.room}
                  </div>
                  
                  {user.role === 'FAC' && (
                    <button 
                      onClick={() => deleteSlot(slot._id)} 
                      className="absolute top-2 right-2 text-red-400 hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Faculty Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay">
          <div className="glass-effect modal-content max-w-md w-full p-6">
            <h2 className="text-xl font-bold mb-4">Add Schedule Slot</h2>
            <form onSubmit={handleAddSlot} className="space-y-4">
              <select className="input-field-alt" required onChange={e => setNewSlot({...newSlot, day: e.target.value})}>
                {days.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <input type="time" className="input-field-alt" required onChange={e => setNewSlot({...newSlot, startTime: e.target.value})} />
                <input type="time" className="input-field-alt" required onChange={e => setNewSlot({...newSlot, endTime: e.target.value})} />
              </div>
              <input placeholder="Subject Name" className="input-field-alt" required onChange={e => setNewSlot({...newSlot, subject: e.target.value})} />
              <input placeholder="Room Number/Lab" className="input-field-alt" required onChange={e => setNewSlot({...newSlot, room: e.target.value})} />
              <div className="flex gap-2 pt-4">
                <button type="button" className="btn-secondary w-full" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary w-full">Save Slot</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}