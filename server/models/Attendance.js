const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  date: { type: String, required: true }, // Saved as YYYY-MM-DD
  semester: { type: String, required: true },
  subject: { type: String, required: true },
  markedBy: { type: String, default: 'Faculty' },
  
  // Groups all students for this specific class into one array
  records: [
    {
      studentId: String,
      studentName: String,
      status: { type: String, enum: ['Present', 'Absent'], default: 'Present' }
    }
  ],
  
  // The locking mechanism you requested
  isLocked: { type: Boolean, default: true }, 
  unlockRequested: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.models.Attendance || mongoose.model('Attendance', AttendanceSchema);