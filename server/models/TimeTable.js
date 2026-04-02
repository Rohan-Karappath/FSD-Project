const mongoose = require('mongoose');

const TimetableSchema = new mongoose.Schema({
  day: { type: String, required: true },
  startTime: { type: String, required: true },
  endTime: { type: String, required: true },
  subject: { type: String, required: true },
  faculty: { type: String, required: true }, // Synchronized name
  room: { type: String, required: true }
}, { timestamps: true }); // Automatically adds createdAt and updatedAt

module.exports = mongoose.model('Timetable', TimetableSchema);