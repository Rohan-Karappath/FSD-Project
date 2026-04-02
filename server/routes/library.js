const express = require('express');
const router = express.Router();
const Book = require('../models/Book');

// Get all books
// URL: GET http://localhost:5000/api/library/books
router.get('/books', async (req, res) => {
  try {
    const books = await Book.find();
    res.json(books);
  } catch (err) { 
    res.status(500).json({ message: "Error fetching from Compass", error: err }); 
  }
});

// Admin Only: Add a book
// URL: POST http://localhost:5000/api/library/add
router.post('/add', async (req, res) => {
  try {
    const book = new Book(req.body);
    await book.save();
    res.status(201).json(book);
  } catch (err) { 
    res.status(400).json({ message: "Could not add book", error: err }); 
  }
});

// Admin Only: Change status (Available <-> Issued)
// URL: PATCH http://localhost:5000/api/library/status/:id
router.patch('/status/:id', async (req, res) => {
  try {
    const book = await Book.findByIdAndUpdate(
      req.params.id, 
      { status: req.body.status }, 
      { new: true }
    );
    res.json(book);
  } catch (err) { 
    res.status(400).json({ message: "Update failed", error: err }); 
  }
});

// Admin Only: Delete a book
// URL: DELETE http://localhost:5000/api/library/:id
router.delete('/:id', async (req, res) => {
  try {
    await Book.findByIdAndDelete(req.params.id);
    res.json({ message: "Book removed from library" });
  } catch (err) { 
    res.status(500).json({ message: "Delete failed", error: err }); 
  }
});

module.exports = router;