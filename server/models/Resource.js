const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: { type: String, enum: ['Lab', 'Projector', 'Hall', 'Other'], required: true },
  location: { type: String, required: true },
  status: { type: String, enum: ['Available', 'Maintenance'], default: 'Available' },
  // Tracks the history of status changes
  maintenanceLogs: [{
    status: String,
    changedAt: { type: Date, default: Date.now },
    reason: { type: String, default: 'Scheduled Check' }
  }]
});

module.exports = mongoose.model('Resource', resourceSchema);