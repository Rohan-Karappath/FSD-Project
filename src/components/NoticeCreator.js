import React, { useState } from 'react';
import { Megaphone, Send, Loader2 } from 'lucide-react';

export default function NoticeCreator({ setNotices }) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePost = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/notices', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content })
      });

      if (response.ok) {
        // Force a global refresh so all portals see the new message
        const freshData = await fetch('http://localhost:5000/api/notices').then(r => r.json());
        setNotices(freshData); 
        
        setTitle('');
        setContent('');
        alert("Success: Notice is now live on all dashboards!");
      }
    } catch (err) {
      alert("Database Connection Error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center gap-4 mb-10">
        <div className="logo-box"><Megaphone size={20} /></div>
        <h2 className="text-3xl font-black text-slate-800">Broadcast Notice</h2>
      </div>

      <form onSubmit={handlePost} className="asset-card">
        <div className="mb-6">
          <label className="sidebar-label block mb-2">Announcement Title</label>
          <input 
            type="text" 
            placeholder="e.g. Holiday Notice" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required 
          />
        </div>

        <div className="mb-8">
          <label className="sidebar-label block mb-2">Message Body</label>
          <textarea 
            placeholder="Type your message here..." 
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-40"
            required 
          />
        </div>

        <button type="submit" className="btn-primary w-full py-4" disabled={loading}>
          {loading ? <Loader2 className="animate-spin" /> : <Send size={20} />}
          {loading ? "Broadcasting..." : "Confirm & Post Notice"}
        </button>
      </form>
    </div>
  );
}