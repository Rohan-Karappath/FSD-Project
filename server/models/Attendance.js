const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  studentId: { type: String, required: true }, // e.g., STU101
  studentName: { type: String, required: true },
  date: { type: Date, default: Date.now },
  status: { type: String, enum: ['Present', 'Absent'], required: true },
  markedBy: { type: String, required: true }, // Faculty ID
  isLocked: { type: Boolean, default: true } // Locked by default when marked by Faculty
});

module.exports = mongoose.model('Attendance', AttendanceSchema);