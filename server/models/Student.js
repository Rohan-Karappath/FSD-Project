const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  department: { type: String, required: true },
  semester: { type: Number, required: true },
  phone: { type: String },
  bloodGroup: { type: String },
  guardianName: { type: String },
  address: { type: String },
  password: { type: String, default: 'Student@123' },
  history: { type: Array, default: [] } // For SGPA/CGPA tracking
});

module.exports = mongoose.model('Student', studentSchema);