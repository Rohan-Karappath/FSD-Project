const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: { 
    type: String, 
    default: "General Update" // Changed to default to prevent validation errors
  },
  content: { 
    type: String, 
    required: true 
  },
  postedBy: { 
    type: String, 
    default: 'Admin' 
  },
  category: { 
    type: String, 
    enum: ['Exam', 'Event', 'General'], 
    default: 'General' 
  },
  createdAt: { // Renamed from 'date' to 'createdAt' to match DashboardView.js
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Notice', noticeSchema);