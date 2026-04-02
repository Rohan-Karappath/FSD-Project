const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  department: { type: String, required: true },
  semester: { type: Number, required: true },
  password: { type: String, default: 'password123' },
  // This matches your Compass: history -> [ { semester, subjects: { "Sub Name": "Grade" } } ]
  history: [
    {
      semester: String,
      subjects: { type: Map, of: String }
    }
  ]
}, { 
  timestamps: true, 
  strict: false 
});

module.exports = mongoose.model('Student', studentSchema);