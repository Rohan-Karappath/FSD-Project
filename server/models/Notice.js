const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema({
  title: { 
    type: String, 
    required: true 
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
  date: { 
    type: Date, 
    default: Date.now 
  }
});

module.exports = mongoose.model('Notice', noticeSchema);