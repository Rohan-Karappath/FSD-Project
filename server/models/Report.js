const mongoose = require('mongoose');

const reportSchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { type: String, enum: ['Academic', 'Attendance', 'Finance'] },
  data: mongoose.Schema.Types.Mixed, // Stores the snapshot of statistics
  generatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Report', reportSchema);