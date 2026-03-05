const mongoose = require('mongoose');

const BookSchema = new mongoose.Schema({
  title: { type: String, required: true },
  author: { type: String, required: true },
  isbn: { type: String, required: true, unique: true },
  category: { type: String },
  status: { type: String, default: 'Available', enum: ['Available', 'Issued'] }
});

module.exports = mongoose.model('Book', BookSchema);