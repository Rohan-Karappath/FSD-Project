import React, { useState, useEffect } from 'react';
import { Monitor, Calendar, Clock, CheckCircle, AlertCircle, Save } from 'lucide-react';

export default function ResourceManagement({ user }) {
  const [resources, setResources] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [newBooking, setNewBooking] = useState({ resourceId: '', date: '', slot: '' });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [resData, bookData] = await Promise.all([
        fetch('http://localhost:5000/api/resources').then(res => res.json()),
        fetch('http://localhost:5000/api/resources/bookings').then(res => res.json())
      ]);
      setResources(resData);
      setBookings(bookData);
      setLoading(false);
    } catch (err) {
      console.error("Resource fetch error:", err);
      setLoading(false);
    }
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
    } catch (err) {
      alert("Booking failed");
    }
  };

  if (loading) return <div className="p-20 text-center"><Monitor className="animate-spin mx-auto" /></div>;

  return (
    <div className="fade-in">
      <h1 className="flex-gap mb-6"><Monitor size={28} className="text-primary" /> Resource Management</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Booking Section (Faculty Only) */}
        {user.role === 'FAC' && (
          <div className="glass-effect lg:col-span-1">
            <h2 className="text-lg font-bold mb-4 flex-gap"><Calendar size={20}/> New Booking</h2>
            <form onSubmit={handleBooking} className="space-y-4">
              <div>
                <label className="text-xs font-bold opacity-60">Select Resource</label>
                <select 
                  className="input-field-alt" 
                  required 
                  value={newBooking.resourceId}
                  onChange={(e) => setNewBooking({...newBooking, resourceId: e.target.value})}
                >
                  <option value="">Choose Resource...</option>
                  {resources.map(r => <option key={r._id} value={r.name}>{r.name} ({r.type})</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold opacity-60">Date</label>
                <input 
                  type="date" 
                  className="input-field-alt" 
                  required 
                  value={newBooking.date}
                  onChange={(e) => setNewBooking({...newBooking, date: e.target.value})}
                />
              </div>
              <div>
                <label className="text-xs font-bold opacity-60">Time Slot</label>
                <select 
                  className="input-field-alt" 
                  required 
                  value={newBooking.slot}
                  onChange={(e) => setNewBooking({...newBooking, slot: e.target.value})}
                >
                  <option value="">Choose Slot...</option>
                  <option value="09:00 AM - 11:00 AM">09:00 AM - 11:00 AM</option>
                  <option value="11:00 AM - 01:00 PM">11:00 AM - 01:00 PM</option>
                  <option value="02:00 PM - 04:00 PM">02:00 PM - 04:00 PM</option>
                </select>
              </div>
              <button type="submit" className="btn-primary w-full flex-center gap-2">
                <Save size={18} /> Confirm Booking
              </button>
            </form>
          </div>
        )}

        {/* Overview Section (Admin and Faculty) */}
        <div className={`glass-effect ${user.role === 'FAC' ? 'lg:col-span-2' : 'lg:col-span-3'}`}>
          <h2 className="text-lg font-bold mb-4 flex-gap"><Clock size={20}/> {user.role === 'ADM' ? 'All Bookings' : 'Current Schedule'}</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200">
                  <th className="py-3 px-2">Resource</th>
                  <th className="py-3 px-2">Date</th>
                  <th className="py-3 px-2">Slot</th>
                  <th className="py-3 px-2">Booked By</th>
                </tr>
              </thead>
              <tbody>
                {bookings.length > 0 ? bookings.map((b, i) => (
                  <tr key={i} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-2 font-medium">{b.resourceId}</td>
                    <td className="py-3 px-2">{new Date(b.date).toLocaleDateString()}</td>
                    <td className="py-3 px-2">
                      <span className="badge bg-primary-light">{b.slot}</span>
                    </td>
                    <td className="py-3 px-2 text-sm opacity-80">{b.facultyName}</td>
                  </tr>
                )) : (
                  <tr>
                    <td colSpan="4" className="py-8 text-center opacity-50">No active bookings found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}