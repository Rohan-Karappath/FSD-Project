const mongoose = require('mongoose');

const librarySchema = new mongoose.Schema({
  bookTitle: { type: String, required: true },
  author: { type: String },
  isbn: { type: String, unique: true },
  category: { type: String },
  status: { type: String, enum: ['Available', 'Issued'], default: 'Available' },
  issuedTo: { type: String, default: null }, // Student ID
  dueDate: { type: Date, default: null }
});

module.exports = mongoose.model('Book', librarySchema);