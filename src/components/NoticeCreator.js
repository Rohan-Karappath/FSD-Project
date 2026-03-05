import React, { useState } from 'react';
import { Megaphone, X, Send, Loader } from 'lucide-react';

export default function NoticeCreator({ isOpen, onClose, onNoticeAdded }) {
  const [isPosting, setIsPosting] = useState(false);
  const [formData, setFormData] = useState({
    title: '', content: '', category: 'General'
  });

  const handlePost = async (e) => {
    e.preventDefault();
    setIsPosting(true);
    try {
      const res = await fetch('http://localhost:5000/api/notices/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        const newNotice = await res.json();
        onNoticeAdded(newNotice); // Updates the list instantly
        setFormData({ title: '', content: '', category: 'General' });
        onClose();
      }
    } catch (err) {
      alert("Failed to post announcement.");
    } finally {
      setIsPosting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay glass-effect">
      <div className="modal-content glass-effect p-8 w-full max-w-md scale-in">
        <div className="flex-between mb-6">
          <h2 className="flex-gap"><Megaphone size={24} className="text-primary" /> New Announcement</h2>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full"><X size={20} /></button>
        </div>

        <form onSubmit={handlePost} className="space-y-4">
          <div>
            <label className="text-xs opacity-60">Notice Title</label>
            <input 
              className="input-field-alt" 
              placeholder="e.g. Semester Exam Schedule" 
              required
              value={formData.title}
              onChange={e => setFormData({...formData, title: e.target.value})}
            />
          </div>

          <div>
            <label className="text-xs opacity-60">Category</label>
            <select 
              className="input-field-alt"
              value={formData.category}
              onChange={e => setFormData({...formData, category: e.target.value})}
            >
              <option value="General">General</option>
              <option value="Exam">Exam Update</option>
              <option value="Event">Campus Event</option>
            </select>
          </div>

          <div>
            <label className="text-xs opacity-60">Details</label>
            <textarea 
              className="input-field-alt min-h-[100px]" 
              placeholder="Provide full details here..."
              required
              value={formData.content}
              onChange={e => setFormData({...formData, content: e.target.value})}
            ></textarea>
          </div>

          <button type="submit" className="btn-primary w-full py-3 flex-center gap-2" disabled={isPosting}>
            {isPosting ? <Loader className="animate-spin" /> : <><Send size={18} /> Post to Dashboard</>}
          </button>
        </form>
      </div>
    </div>
  );
}