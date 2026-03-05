const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  email: { type: String, required: true },
  department: { type: String, required: true },
  designation: { type: String, required: true },
  phone: { type: String },
  password: { type: String, default: 'Faculty@123' }
});

module.exports = mongoose.model('Faculty', facultySchema);