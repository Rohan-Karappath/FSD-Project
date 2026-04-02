import React, { useState, useEffect } from 'react';
// FIXED: Icon name 'Tool' changed to 'Wrench' to fix compilation error
import { Monitor, Calendar, Clock, Save, Plus, Settings, Wrench, History } from 'lucide-react';

export default function ResourceManagement({ user }) {
  const [resources, setResources] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [newResource, setNewResource] = useState({ name: '', type: 'Lab', location: '' });
  const [newBooking, setNewBooking] = useState({ resourceId: '', date: '', slot: '' });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resData, bookData] = await Promise.all([
        fetch('http://localhost:5000/api/resources').then(res => res.json()),
        fetch('http://localhost:5000/api/resources/bookings').then(res => res.json())
      ]);
      setResources(Array.isArray(resData) ? resData : []);
      setBookings(Array.isArray(bookData) ? bookData : []);
      setLoading(false);
    } catch (err) {
      console.error("Resource fetch error:", err);
      setLoading(false);
    }
  };

  const handleCreateResource = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/resources/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newResource)
      });
      if (res.ok) {
        alert("Resource Created Successfully!");
        setNewResource({ name: '', type: 'Lab', location: '' });
        fetchData();
      }
    } catch (err) { alert("Error creating resource"); }
  };

  const toggleStatus = async (id, currentStatus) => {
    const nextStatus = currentStatus === 'Available' ? 'Maintenance' : 'Available';
    const reason = prompt(`Reason for setting to ${nextStatus}:`, nextStatus === 'Maintenance' ? 'Scheduled Repair' : 'Restored');
    if (reason === null) return;

    try {
      await fetch(`http://localhost:5000/api/resources/status/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus, reason })
      });
      fetchData();
    } catch (err) { alert("Status update failed"); }
  };

  const handleBooking = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('http://localhost:5000/api/resources/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...newBooking, facultyId: user.id, facultyName: user.name })
      });
      if (res.ok) {
        alert("Slot Booked Successfully!");
        fetchData();
        setNewBooking({ resourceId: '', date: '', slot: '' });
      } else {
        const error = await res.json();
        alert(error.message || "Slot unavailable");
      }
    } catch (err) { alert("Booking failed"); }
  };

  if (loading) return <div className="p-20 text-center"><Monitor className="animate-spin mx-auto" /></div>;

  return (
    <div className="fade-in">
      <h1 className="flex-gap mb-6"><Monitor size={28} className="text-primary" /> Resource Management</h1>

      {/* --- ADMIN: ASSET REGISTRY --- */}
      {user.role === 'ADM' && (
        <div className="glass-effect mb-8 border-2 border-primary/20">
          <h2 className="text-lg font-bold mb-4 flex-gap"><Settings size={20}/> Admin: Asset Registry</h2>
          <form onSubmit={handleCreateResource} className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <input className="input-field-alt" placeholder="Resource Name" required 
              value={newResource.name} onChange={e => setNewResource({...newResource, name: e.target.value})} />
            <select className="input-field-alt" value={newResource.type} onChange={e => setNewResource({...newResource, type: e.target.value})}>
              <option value="Lab">Computer Lab</option>
              <option value="Projector">Projector</option>
              <option value="Hall">Seminar Hall</option>
            </select>
            <input className="input-field-alt" placeholder="Location" required 
              value={newResource.location} onChange={e => setNewResource({...newResource, location: e.target.value})} />
            <button className="btn-primary flex-center gap-2"><Plus size={18}/> Register Asset</button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map(r => (
              <div key={r._id} className="p-5 rounded-2xl bg-white/5 border border-white/10 transition-all">
                <div className="flex-between mb-3">
                  <span className={`badge ${r.status === 'Available' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'}`}>
                    {r.status}
                  </span>
                  <button onClick={() => toggleStatus(r._id, r.status)} className="p-2 hover:bg-white/10 rounded-full text-primary">
                    {/* CORRECTED ICON */}
                    <Wrench size={16} />
                  </button>
                </div>
                <h3 className="font-bold text-lg">{r.name}</h3>
                <p className="text-xs opacity-60 mb-4">{r.type} • {r.location}</p>
                
                <div className="mt-4 pt-3 border-t border-white/5">
                  <p className="text-[10px] font-bold uppercase opacity-40 mb-2 flex items-center gap-1"><History size={10}/> Last Log</p>
                  {r.maintenanceLogs?.slice(-1).map((log, i) => (
                    <div key={i} className="text-[10px] opacity-70 italic">{log.reason} ({new Date(log.changedAt).toLocaleDateString()})</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* --- FACULTY: BOOKING --- */}
        {user.role === 'FAC' && (
          <div className="glass-effect lg:col-span-1 border-l-4 border-primary">
            <h2 className="text-lg font-bold mb-4 flex-gap"><Calendar size={20}/> Faculty Booking</h2>
            <form onSubmit={handleBooking} className="space-y-4">
              <select className="input-field-alt" required value={newBooking.resourceId}
                onChange={(e) => setNewBooking({...newBooking, resourceId: e.target.value})}>
                <option value="">Select Resource...</option>
                {resources.filter(r => r.status === 'Available').map(r => (
                  <option key={r._id} value={r.name}>{r.name}</option>
                ))}
              </select>
              <input type="date" className="input-field-alt" required value={newBooking.date}
                onChange={(e) => setNewBooking({...newBooking, date: e.target.value})} />
              <select className="input-field-alt" required value={newBooking.slot}
                onChange={(e) => setNewBooking({...newBooking, slot: e.target.value})}>
                <option value="">Select Slot...</option>
                <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
              </select>
              <button type="submit" className="btn-primary w-full py-3">Confirm Reservation</button>
            </form>
          </div>
        )}

        <div className={`glass-effect ${user.role === 'FAC' ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <h2 className="text-lg font-bold mb-6 flex-gap"><Clock size={20}/> Current Schedule</h2>
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-white/10 text-xs uppercase opacity-60">
                <th className="py-4 px-2">Asset</th>
                <th className="py-4 px-2">Date</th>
                <th className="py-4 px-2">Slot</th>
                <th className="py-4 px-2">Faculty Member</th>
              </tr>
            </thead>
            <tbody>
              {bookings.length > 0 ? bookings.map((b, i) => (
                <tr key={i} className="border-b border-white/5">
                  <td className="py-4 px-2 font-bold">{b.resourceId}</td>
                  <td className="py-4 px-2">{new Date(b.date).toLocaleDateString()}</td>
                  <td className="py-4 px-2"><span className="badge bg-primary/10 text-primary">{b.slot}</span></td>
                  <td className="py-4 px-2 text-sm opacity-80">{b.facultyName}</td>
                </tr>
              )) : (
                <tr><td colSpan="4" className="py-10 text-center opacity-40">No active bookings.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}