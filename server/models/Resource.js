const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Lab', 'Projector', 'Hall', 'Other'], required: true },
  location: { type: String, required: true },
  status: { type: String, enum: ['Available', 'Booked', 'Maintenance'], default: 'Available' },
  currentBooking: {
    studentId: String,
    endTime: Date
  }
});

module.exports = mongoose.model('Resource', resourceSchema);