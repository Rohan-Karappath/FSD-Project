const mongoose = require('mongoose');

const BookingSchema = new mongoose.Schema({
  resourceId: { type: String, required: true }, // The name of the resource (e.g., Seminar Hall)
  facultyId: { type: String, required: true },
  facultyName: { type: String, required: true },
  date: { type: Date, required: true },
  slot: { type: String, required: true }, // e.g., "09:00 AM - 11:00 AM"
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Booking', BookingSchema);